<?php
declare(strict_types=1);

namespace App\Services;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

/**
 * EmailService - PHPMailer ile E-posta Gönderimi
 */
class EmailService {
    
    private PHPMailer $mail;
    
    public function __construct() {
        $this->mail = new PHPMailer(true);
        $this->configureSMTP();
    }
    
    /**
     * SMTP Yapılandırması
     */
    private function configureSMTP(): void {
        try {
            $this->mail->isSMTP();
            $this->mail->Host = SMTP_HOST;
            $this->mail->SMTPAuth = true;
            $this->mail->Username = SMTP_USERNAME;
            $this->mail->Password = SMTP_PASSWORD;
            $this->mail->SMTPSecure = SMTP_SECURE;
            $this->mail->Port = SMTP_PORT;
            $this->mail->CharSet = 'UTF-8';
            
            // SSL Sertifika Doğrulama Ayarları (Hosting uyumsuzluğu için)
            $this->mail->SMTPOptions = [
                'ssl' => [
                    'verify_peer' => false,
                    'verify_peer_name' => false,
                    'allow_self_signed' => true
                ]
            ];
            
            // Varsayılan gönderen
            $this->mail->setFrom(MAIL_FROM, MAIL_FROM_NAME);
            
            // Debug (geliştirme ortamında)
            if (DEBUG_MODE) {
                $this->mail->SMTPDebug = 0; // 0: Kapalı, 2: Detaylı
            }
        } catch (Exception $e) {
            error_log("SMTP Configuration Error: " . $e->getMessage());
        }
    }
    
    /**
     * Hoş Geldin E-postası
     */
    public function sendWelcomeEmail(string $toEmail, string $toName): bool {
        try {
            $this->mail->clearAddresses();
            $this->mail->addAddress($toEmail, $toName);
            $this->mail->addReplyTo(MAIL_REPLY_TO, MAIL_FROM_NAME);
            
            $this->mail->isHTML(true);
            $this->mail->Subject = '🎉 Hoş Geldiniz - ' . APP_NAME;
            
            $body = $this->getWelcomeEmailTemplate($toName);
            $this->mail->Body = $body;
            $this->mail->AltBody = strip_tags($body);
            
            return $this->mail->send();
        } catch (Exception $e) {
            error_log("Email Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Şifre Sıfırlama E-postası
     */
    public function sendPasswordResetEmail(string $toEmail, string $toName, string $resetToken): bool {
        try {
            $this->mail->clearAddresses();
            $this->mail->addAddress($toEmail, $toName);
            $this->mail->addReplyTo(MAIL_REPLY_TO, MAIL_FROM_NAME);
            
            $this->mail->isHTML(true);
            $this->mail->Subject = '🔐 Şifre Sıfırlama Talebi - ' . APP_NAME;
            
            $resetLink = SITE_URL . '/reset-password?token=' . $resetToken;
            $body = $this->getPasswordResetTemplate($toName, $resetLink);
            
            $this->mail->Body = $body;
            $this->mail->AltBody = strip_tags($body);
            
            return $this->mail->send();
        } catch (Exception $e) {
            error_log("Email Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Sipariş Onay E-postası
     */
    public function sendOrderConfirmationEmail(string $toEmail, string $toName, array $orderDetails): bool {
        try {
            $this->mail->clearAddresses();
            $this->mail->addAddress($toEmail, $toName);
            $this->mail->addReplyTo(MAIL_REPLY_TO, MAIL_FROM_NAME);
            
            $this->mail->isHTML(true);
            $this->mail->Subject = '✅ Siparişiniz Onaylandı #' . $orderDetails['order_id'];
            
            $body = $this->getOrderConfirmationTemplate($toName, $orderDetails);
            $this->mail->Body = $body;
            $this->mail->AltBody = strip_tags($body);
            
            return $this->mail->send();
        } catch (Exception $e) {
            error_log("Email Error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Genel E-posta Gönderimi
     */
    public function sendEmail(string $toEmail, string $toName, string $subject, string $body): bool {
        try {
            $this->mail->clearAddresses();
            $this->mail->addAddress($toEmail, $toName);
            $this->mail->addReplyTo(MAIL_REPLY_TO, MAIL_FROM_NAME);
            
            $this->mail->isHTML(true);
            $this->mail->Subject = $subject;
            $this->mail->Body = $body;
            $this->mail->AltBody = strip_tags($body);
            
            return $this->mail->send();
        } catch (Exception $e) {
            error_log("Email Error: " . $e->getMessage());
            return false;
        }
    }
    
    // ========== EMAIL TEMPLATES ==========
    
    /**
     * Hoş Geldin Template
     */
    private function getWelcomeEmailTemplate(string $name): string {
        $siteUrl = SITE_URL;
        return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎉 Hoş Geldiniz!</h1>
        </div>
        <div class="content">
            <p>Merhaba <strong>{$name}</strong>,</p>
            <p><strong>Çiçek Yaşam Koçu</strong> ailesine hoş geldiniz! Kaydınız başarıyla tamamlandı.</p>
            <p>Artık profesyonel video kurslarımıza ve e-kitaplarımıza erişebilir, potansiyelinizi keşfedebilirsiniz.</p>
            <a href="{$siteUrl}/store" class="button">Mağazayı Keşfet</a>
            <p>Sorularınız için bizimle iletişime geçebilirsiniz.</p>
            <p>Sevgilerle,<br><strong>Çiçek Yaşam Koçu Ekibi</strong></p>
        </div>
        <div class="footer">
            <p>&copy; 2025 Çiçek Yaşam Koçu. Tüm hakları saklıdır.</p>
            <p><a href="{$siteUrl}">cicekyasamkocu.com</a></p>
        </div>
    </div>
</body>
</html>
HTML;
    }
    
    /**
     * Şifre Sıfırlama Template
     */
    private function getPasswordResetTemplate(string $name, string $resetLink): string {
        return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc3545; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
        .button { display: inline-block; padding: 12px 30px; background: #dc3545; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Şifre Sıfırlama</h1>
        </div>
        <div class="content">
            <p>Merhaba <strong>{$name}</strong>,</p>
            <p>Şifre sıfırlama talebinde bulundunuz. Yeni şifre oluşturmak için aşağıdaki butona tıklayın:</p>
            <a href="{$resetLink}" class="button">Şifremi Sıfırla</a>
            <div class="warning">
                <strong>⚠️ Önemli:</strong> Bu link 1 saat geçerlidir. Eğer bu talebi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.
            </div>
            <p>Link çalışmıyorsa şu adresi tarayıcınıza kopyalayın:</p>
            <p style="word-break: break-all; color: #666; font-size: 12px;">{$resetLink}</p>
            <p>Güvenliğiniz bizim için önemlidir.</p>
            <p>Sevgilerle,<br><strong>Çiçek Yaşam Koçu Ekibi</strong></p>
        </div>
        <div class="footer">
            <p>&copy; 2025 Çiçek Yaşam Koçu. Tüm hakları saklıdır.</p>
        </div>
    </div>
</body>
</html>
HTML;
    }
    
    /**
     * Sipariş Onay Template
     */
    private function getOrderConfirmationTemplate(string $name, array $order): string {
        $siteUrl = SITE_URL;
        $currentDate = date('d.m.Y H:i');
        
        $orderItems = '';
        foreach ($order['items'] as $item) {
            $orderItems .= "<tr>
                <td style='padding: 10px; border-bottom: 1px solid #eee;'>{$item['title']}</td>
                <td style='padding: 10px; border-bottom: 1px solid #eee; text-align: right;'>" . number_format((float)$item['price'], 2, ',', '.') . " TL</td>
            </tr>";
        }
        
        $totalFormatted = number_format((float)$order['total'], 2, ',', '.');
        
        return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #28a745; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
        .order-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Siparişiniz Onaylandı!</h1>
        </div>
        <div class="content">
            <p>Merhaba <strong>{$name}</strong>,</p>
            <p>Siparişiniz başarıyla alındı. Ödemeniz onaylandı ve ürünlerinize erişebilirsiniz.</p>
            <h3>Sipariş Detayları</h3>
            <p><strong>Sipariş No:</strong> #{$order['order_id']}</p>
            <p><strong>Tarih:</strong> {$currentDate}</p>
            <table class="order-table">
                <thead>
                    <tr style="background: #f8f9fa;">
                        <th style="padding: 10px; text-align: left;">Ürün</th>
                        <th style="padding: 10px; text-align: right;">Fiyat</th>
                    </tr>
                </thead>
                <tbody>
                    {$orderItems}
                </tbody>
                <tfoot>
                    <tr style="font-weight: bold;">
                        <td style="padding: 10px;">TOPLAM</td>
                        <td style="padding: 10px; text-align: right;">{$totalFormatted} TL</td>
                    </tr>
                </tfoot>
            </table>
            <a href="{$siteUrl}/account/library" class="button">Kitaplığıma Git</a>
            <p>İyi günler dileriz!</p>
            <p>Sevgilerle,<br><strong>Çiçek Yaşam Koçu Ekibi</strong></p>
        </div>
        <div class="footer">
            <p>&copy; 2025 Çiçek Yaşam Koçu. Tüm hakları saklıdır.</p>
        </div>
    </div>
</body>
</html>
HTML;
    }
}
