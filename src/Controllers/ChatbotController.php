<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;

/**
 * ChatbotController - Gemini API entegrasyonu
 * AI-powered chatbot responses
 */
class ChatbotController extends Controller {
    
    /**
     * Gemini API endpoint (Flash 2.5 - En hızlı model)
     */
    private string $geminiApiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';
    
    /**
     * API anahtarını config'den al
     */
    private function getApiKey(): string {
        return defined('GEMINI_API_KEY') ? GEMINI_API_KEY : '';
    }
    
    /**
     * Chatbot API endpoint
     * POST /api/chatbot
     */
    public function processMessage() {
        // Only accept POST requests
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->jsonResponse(['error' => 'Method not allowed'], 405);
            return;
        }
        
        // Get JSON input
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['message'])) {
            $this->jsonResponse(['error' => 'Invalid input'], 400);
            return;
        }
        
        $userMessage = trim($input['message']);
        $context = $input['context'] ?? [];
        $history = $input['history'] ?? [];
        
        // Rate limiting (basit)
        if (!$this->checkRateLimit()) {
            $this->jsonResponse([
                'error' => 'Çok fazla istek. Lütfen biraz bekleyin.',
                'response' => 'Üzgünüm, şu anda çok meşgulüm. Lütfen bir süre sonra tekrar deneyin.'
            ], 429);
            return;
        }
        
        // Get AI response
        try {
            $response = $this->getGeminiResponse($userMessage, $context, $history);
            
            // Log conversation (opsiyonel)
            $this->logConversation($userMessage, $response);
            
            $this->jsonResponse([
                'success' => true,
                'response' => $response,
                'timestamp' => time()
            ]);
            
        } catch (\Exception $e) {
            error_log('Chatbot Error: ' . $e->getMessage());
            
            // Fallback response
            $fallback = $this->getFallbackResponse($context);
            
            $this->jsonResponse([
                'success' => false,
                'response' => $fallback,
                'error' => 'AI service temporarily unavailable'
            ], 200); // Still 200 to show fallback
        }
    }
    
    /**
     * Gemini API'ye istek gönder
     */
    private function getGeminiResponse(string $userMessage, array $context, array $history): string {
        $apiKey = $this->getApiKey();
        
        if (empty($apiKey)) {
            throw new \Exception('Gemini API key not configured');
        }
        
        // Build prompt with context
        $systemPrompt = $this->buildSystemPrompt($context);
        $conversationContext = $this->buildConversationHistory($history);
        
        $fullPrompt = $systemPrompt . "\n\n" . $conversationContext . "\n\nKullanıcı: " . $userMessage . "\n\nAsistan:";
        
        // Prepare request
        $data = [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $fullPrompt]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature' => 0.7,
                'topK' => 40,
                'topP' => 0.95,
                'maxOutputTokens' => 512,
            ],
            'safetySettings' => [
                [
                    'category' => 'HARM_CATEGORY_HARASSMENT',
                    'threshold' => 'BLOCK_MEDIUM_AND_ABOVE'
                ],
                [
                    'category' => 'HARM_CATEGORY_HATE_SPEECH',
                    'threshold' => 'BLOCK_MEDIUM_AND_ABOVE'
                ]
            ]
        ];
        
        // Make API request
        $ch = curl_init($this->geminiApiUrl . '?key=' . $apiKey);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json'
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode !== 200) {
            throw new \Exception('Gemini API error: HTTP ' . $httpCode);
        }
        
        $result = json_decode($response, true);
        
        if (!isset($result['candidates'][0]['content']['parts'][0]['text'])) {
            throw new \Exception('Invalid Gemini API response');
        }
        
        $aiResponse = $result['candidates'][0]['content']['parts'][0]['text'];
        
        // Clean and format response
        return $this->formatResponse($aiResponse);
    }
    
    /**
     * System prompt oluştur (Langchain-style)
     */
    private function buildSystemPrompt(array $context): string {
        $role = $context['role'] ?? 'Yardımcı AI Asistan';
        $contextInfo = $context['context'] ?? '';
        $instructions = $context['instructions'] ?? '';
        $tone = $context['tone'] ?? 'Profesyonel ve yardımsever';
        
        $platformInfo = $context['platform_info'] ?? [];
        $platformName = $platformInfo['name'] ?? 'Çiçek Yaşam Koçu';
        
        return <<<PROMPT
Sen bir yapay zeka asistanısın. Rolün: {$role}

Bağlam (Context):
{$contextInfo}

Talimatlar:
{$instructions}

Ton: {$tone}

Platform Bilgileri:
- Platform Adı: {$platformName}
- Ürünler: Video Kurslar, E-Kitaplar, Yaşam Koçluğu İçerikleri
- Ödeme: Güvenli online ödeme (Iyzico)

Önemli Kurallar:
1. Türkçe cevap ver
2. Kısa, net ve anlaşılır ol (maksimum 3-4 cümle)
3. HTML kullanma, sadece düz metin
4. Sorulara doğrudan cevap ver
5. Gerektiğinde bağlantı öner (/store, /about gibi)
6. Emoji kullanabilirsin ama abartma (1-2 emoji yeterli)
7. Yanlış bilgi verme, emin değilsen "iletişime geçin" de
PROMPT;
    }
    
    /**
     * Conversation history formatla
     */
    private function buildConversationHistory(array $history): string {
        if (empty($history)) {
            return '';
        }
        
        $formatted = "Önceki Konuşma:\n";
        
        foreach ($history as $entry) {
            $role = $entry['role'] === 'user' ? 'Kullanıcı' : 'Asistan';
            $content = $entry['content'];
            $formatted .= "{$role}: {$content}\n";
        }
        
        return $formatted;
    }
    
    /**
     * Response formatla ve temizle
     */
    private function formatResponse(string $response): string {
        // Remove markdown
        $response = preg_replace('/\*\*(.*?)\*\*/', '$1', $response);
        $response = preg_replace('/\*(.*?)\*/', '$1', $response);
        
        // Clean HTML (güvenlik)
        $response = strip_tags($response, '<a><br>');
        
        // Limit length
        if (mb_strlen($response) > 800) {
            $response = mb_substr($response, 0, 800) . '...';
        }
        
        return trim($response);
    }
    
    /**
     * Fallback response (API başarısız olursa)
     */
    private function getFallbackResponse(array $context): string {
        $intent = $context['user_message'] ?? '';
        
        // Intent-based fallback
        if (stripos($intent, 'ürün') !== false || stripos($intent, 'kurs') !== false) {
            return 'Ürünlerimizi görmek için mağaza sayfamızı ziyaret edebilirsiniz: /store 📚';
        }
        
        if (stripos($intent, 'sipariş') !== false || stripos($intent, 'satın') !== false) {
            return 'Sipariş vermek için ürün sayfasından "Satın Al" butonunu kullanabilirsiniz. 🛒';
        }
        
        if (stripos($intent, 'ödeme') !== false || stripos($intent, 'fiyat') !== false) {
            return 'Güvenli ödeme için Iyzico kullanıyoruz. Kredi kartı ve banka kartı kabul edilir. 💳';
        }
        
        if (stripos($intent, 'iletişim') !== false) {
            return 'Bize ulaşın: info@cicekyasamkocu.com | +90 555 123 4567 📞';
        }
        
        return 'Size yardımcı olmak isterim! Lütfen sorunuzu biraz daha detaylandırır mısınız? Veya bizimle iletişime geçebilirsiniz: info@cicekyasamkocu.com';
    }
    
    /**
     * Rate limiting (basit - session tabanlı)
     */
    private function checkRateLimit(): bool {
        if (!isset($_SESSION['chatbot_requests'])) {
            $_SESSION['chatbot_requests'] = [];
        }
        
        $now = time();
        $timeWindow = 60; // 1 dakika
        $maxRequests = 10; // Dakikada max 10 istek
        
        // Eski istekleri temizle
        $_SESSION['chatbot_requests'] = array_filter(
            $_SESSION['chatbot_requests'],
            fn($timestamp) => ($now - $timestamp) < $timeWindow
        );
        
        // Limit kontrolü
        if (count($_SESSION['chatbot_requests']) >= $maxRequests) {
            return false;
        }
        
        // Yeni isteği ekle
        $_SESSION['chatbot_requests'][] = $now;
        
        return true;
    }
    
    /**
     * Konuşmayı logla (opsiyonel)
     */
    private function logConversation(string $userMessage, string $aiResponse): void {
        // Database'e kaydet (opsiyonel)
        // Bu fonksiyonu gerektiğinde implement edebilirsin
        
        // Şimdilik sadece error log'a yaz (debugging için)
        if (defined('DEBUG_MODE') && DEBUG_MODE) {
            error_log(sprintf(
                '[Chatbot] User: %s | AI: %s',
                substr($userMessage, 0, 100),
                substr($aiResponse, 0, 100)
            ));
        }
    }
    
    /**
     * JSON response helper
     */
    private function jsonResponse(array $data, int $statusCode = 200): void {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }
}
