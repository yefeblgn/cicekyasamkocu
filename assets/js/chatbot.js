/* ===================================================================
 * AI Chatbot JavaScript (Gemini API Integration)
 * Akıllı sohbet botu - Langchain-style prompt yönetimi
 * =================================================================== */

class AIChatbot {
    constructor() {
        this.isOpen = false;
        this.conversationHistory = [];
        this.systemPrompts = this.loadSystemPrompts();
        
        // DOM Elements
        this.trigger = document.getElementById('chatbotTrigger');
        this.window = document.getElementById('chatbotWindow');
        this.body = document.getElementById('chatbotBody');
        this.messages = document.getElementById('chatbotMessages');
        this.input = document.getElementById('chatbotInput');
        this.sendBtn = document.getElementById('chatbotSend');
        this.refreshBtn = document.getElementById('chatbotRefresh');
        this.badge = document.getElementById('chatbotBadge');
        
        this.init();
    }
    
    init() {
        // Event Listeners
        this.trigger?.addEventListener('click', () => this.toggle());
        this.sendBtn?.addEventListener('click', () => this.sendMessage());
        this.input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        this.input?.addEventListener('input', (e) => {
            this.sendBtn.disabled = !e.target.value.trim();
        });
        this.refreshBtn?.addEventListener('click', () => this.resetConversation());
        
        // Quick Replies
        document.querySelectorAll('.chatbot-quick-reply').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const message = e.target.getAttribute('data-message');
                this.sendMessage(message);
                document.getElementById('quickReplies').style.display = 'none';
            });
        });
        
        // Draggable (Desktop only) - DEVRE DIŞI (Kullanıcı isteği)
        // if (window.innerWidth > 768) {
        //     this.makeDraggable();
        // }
        
        // Load conversation from localStorage
        this.loadConversation();
        
        // Show welcome badge after 3 seconds
        setTimeout(() => {
            if (!this.isOpen) {
                this.badge.style.display = 'flex';
            }
        }, 3000);
    }
    
    toggle() {
        this.isOpen = !this.isOpen;
        this.trigger.classList.toggle('active');
        this.window.classList.toggle('active');
        
        if (this.isOpen) {
            this.badge.style.display = 'none';
            this.input.focus();
        }
    }
    
    async sendMessage(text = null) {
        const message = text || this.input.value.trim();
        if (!message) return;
        
        // Clear input
        this.input.value = '';
        this.sendBtn.disabled = true;
        
        // Add user message
        this.addMessage(message, 'user');
        
        // Show typing indicator
        const typingId = this.showTyping();
        
        // Get AI response
        try {
            const response = await this.getAIResponse(message);
            this.removeTyping(typingId);
            this.addMessage(response, 'bot');
        } catch (error) {
            this.removeTyping(typingId);
            this.addMessage('Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.', 'bot', true);
            console.error('Chatbot Error:', error);
        }
        
        // Save conversation
        this.saveConversation();
    }
    
    async getAIResponse(userMessage) {
        // Detect intent from user message
        const intent = this.detectIntent(userMessage);
        const systemPrompt = this.getSystemPrompt(intent);
        
        // Build conversation context
        const context = this.buildContext(systemPrompt, userMessage);
        
        // Call Gemini API
        try {
            const response = await fetch('/api/chatbot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMessage,
                    context: context,
                    history: this.conversationHistory.slice(-5) // Last 5 messages
                })
            });
            
            if (!response.ok) {
                throw new Error('API request failed');
            }
            
            const data = await response.json();
            
            // Update conversation history
            this.conversationHistory.push({
                role: 'user',
                content: userMessage
            });
            this.conversationHistory.push({
                role: 'assistant',
                content: data.response
            });
            
            return data.response;
        } catch (error) {
            console.error('API Error:', error);
            return this.getFallbackResponse(intent);
        }
    }
    
    detectIntent(message) {
        const msg = message.toLowerCase();
        
        // Intent patterns (Langchain-style)
        const intents = {
            'product_inquiry': ['ürün', 'kurs', 'kitap', 'içerik', 'neler var', 'satış'],
            'order': ['sipariş', 'satın al', 'nasıl alırım', 'nasıl sipariş'],
            'payment': ['ödeme', 'fiyat', 'kaç tl', 'kredi kart', 'havale'],
            'contact': ['iletişim', 'telefon', 'email', 'ulaş', 'adres'],
            'about': ['hakkında', 'kim', 'nedir', 'hikaye'],
            'support': ['yardım', 'sorun', 'hata', 'çalışmıyor', 'destek'],
            'greeting': ['merhaba', 'selam', 'günaydın', 'iyi günler', 'hi', 'hello']
        };
        
        for (const [intent, keywords] of Object.entries(intents)) {
            if (keywords.some(keyword => msg.includes(keyword))) {
                return intent;
            }
        }
        
        return 'general';
    }
    
    getSystemPrompt(intent) {
        return this.systemPrompts[intent] || this.systemPrompts['general'];
    }
    
    loadSystemPrompts() {
        return {
            'general': {
                role: 'Çiçek Yaşam Koçu AI Asistanı',
                context: 'Sen bir yaşam koçluğu platformunun yardımsever AI asistanısın.',
                instructions: 'Kullanıcılara kibar, profesyonel ve yardımsever bir şekilde cevap ver. Türkçe konuş.',
                tone: 'Sıcak, dostça ve profesyonel'
            },
            'product_inquiry': {
                role: 'Ürün Danışmanı',
                context: 'Platformda video kurslar ve e-kitaplar satılıyor. Yaşam koçluğu, kişisel gelişim, kariyer konularında içerikler var.',
                instructions: 'Ürünleri tanıt, faydalarını anlat. Mağaza sayfasına yönlendir: /store',
                tone: 'Hevesli, ikna edici'
            },
            'order': {
                role: 'Sipariş Asistanı',
                context: 'Kullanıcılar online ödeme yaparak dijital ürün satın alabilir.',
                instructions: 'Sipariş sürecini adım adım anlat: 1) Ürün seç 2) Satın Al 3) Ödeme 4) Kütüphanede görüntüle',
                tone: 'Açıklayıcı, net'
            },
            'payment': {
                role: 'Ödeme Danışmanı',
                context: 'Iyzico güvenli ödeme altyapısı kullanılıyor. Kredi kartı, banka kartı kabul ediliyor.',
                instructions: 'Ödeme yöntemlerini ve güvenlik önlemlerini anlat. 3D Secure, SSL sertifikası vurgusu yap.',
                tone: 'Güven verici, detaylı'
            },
            'contact': {
                role: 'İletişim Temsilcisi',
                context: 'İletişim bilgileri: info@cicekyasamkocu.com, +90 555 123 4567',
                instructions: 'İletişim kanallarını paylaş. Sosyal medya hesaplarını öner.',
                tone: 'Yardımsever, erişilebilir'
            },
            'about': {
                role: 'Marka Elçisi',
                context: 'Çiçek Yaşam Koçu, insanların potansiyellerini keşfetmelerine yardımcı olan bir platformdur.',
                instructions: 'Hakkında sayfasına yönlendir: /about. Misyonu ve vizyonu anlat.',
                tone: 'İlham verici, tutkulu'
            },
            'support': {
                role: 'Teknik Destek',
                context: 'Kullanıcıların sorunlarını çözmek için teknik destek sağla.',
                instructions: 'Sorunu anla, çözüm öner. Gerekirse insan desteğe yönlendir.',
                tone: 'Sabırlı, çözüm odaklı'
            },
            'greeting': {
                role: 'Karşılama Görevlisi',
                context: 'Yeni gelen kullanıcıyı karşıla.',
                instructions: 'Sıcak karşıla, platformu tanıt, nasıl yardımcı olabileceğini sor.',
                tone: 'Samimi, hoş'
            }
        };
    }
    
    buildContext(systemPrompt, userMessage) {
        return {
            role: systemPrompt.role,
            context: systemPrompt.context,
            instructions: systemPrompt.instructions,
            tone: systemPrompt.tone,
            user_message: userMessage,
            platform_info: {
                name: 'Çiçek Yaşam Koçu',
                url: window.location.origin,
                products: ['Video Kurslar', 'E-Kitaplar', 'Danışmanlık'],
                payment: 'Iyzico (Güvenli Online Ödeme)'
            }
        };
    }
    
    getFallbackResponse(intent) {
        const fallbacks = {
            'product_inquiry': 'Ürünlerimizi görmek için <a href="/store">Mağaza</a> sayfamızı ziyaret edebilirsiniz. Video kurslar ve e-kitaplarımız sizi bekliyor! 📚',
            'order': 'Sipariş vermek için ürün detay sayfasından "Satın Al" butonuna tıklayabilirsiniz. İşlem çok kolay! 🛒',
            'payment': 'Güvenli ödeme için Iyzico altyapısını kullanıyoruz. Kredi kartı ve banka kartı ile ödeme yapabilirsiniz. 💳',
            'contact': 'Bize ulaşmak için: 📧 info@cicekyasamkocu.com | 📞 +90 555 123 4567',
            'about': 'Hakkımızda daha fazla bilgi için <a href="/about">Hakkında</a> sayfamızı ziyaret edebilirsiniz.',
            'support': 'Size yardımcı olmak isterim! Lütfen sorununuzu detaylı anlatır mısınız?',
            'greeting': 'Merhaba! 👋 Size nasıl yardımcı olabilirim?'
        };
        
        return fallbacks[intent] || 'Üzgünüm, şu anda yardımcı olamıyorum. Lütfen tekrar deneyin veya bizimle iletişime geçin.';
    }
    
    addMessage(text, sender = 'bot', isError = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chatbot-message ${sender}`;
        
        const time = new Date().toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const avatar = sender === 'user' ? 
            (document.querySelector('.user-avatar')?.textContent || 'U') : 
            'AI';
        
        messageDiv.innerHTML = `
            <div class="chatbot-message-avatar">${avatar}</div>
            <div class="chatbot-message-content">
                <div class="chatbot-message-bubble ${isError ? 'chatbot-error' : ''}">
                    ${text}
                </div>
                <div class="chatbot-message-time">${time}</div>
            </div>
        `;
        
        this.messages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chatbot-message bot';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="chatbot-message-avatar">AI</div>
            <div class="chatbot-message-content">
                <div class="chatbot-typing">
                    <div class="chatbot-typing-dot"></div>
                    <div class="chatbot-typing-dot"></div>
                    <div class="chatbot-typing-dot"></div>
                </div>
            </div>
        `;
        
        this.messages.appendChild(typingDiv);
        this.scrollToBottom();
        return 'typing-indicator';
    }
    
    removeTyping(id) {
        document.getElementById(id)?.remove();
    }
    
    scrollToBottom() {
        this.body.scrollTop = this.body.scrollHeight;
    }
    
    resetConversation() {
        if (!confirm('Sohbeti sıfırlamak istediğinizden emin misiniz?')) return;
        
        this.conversationHistory = [];
        this.messages.innerHTML = `
            <div class="chatbot-message bot">
                <div class="chatbot-message-avatar">AI</div>
                <div class="chatbot-message-content">
                    <div class="chatbot-message-bubble">
                        👋 Merhaba! Ben AI asistanınızım. Size nasıl yardımcı olabilirim?
                    </div>
                    <div class="chatbot-message-time">${new Date().toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}</div>
                </div>
            </div>
        `;
        document.getElementById('quickReplies').style.display = 'flex';
        localStorage.removeItem('chatbot_conversation');
    }
    
    saveConversation() {
        localStorage.setItem('chatbot_conversation', JSON.stringify(this.conversationHistory));
    }
    
    loadConversation() {
        const saved = localStorage.getItem('chatbot_conversation');
        if (saved) {
            this.conversationHistory = JSON.parse(saved);
        }
    }
    
    makeDraggable() {
        const header = document.getElementById('chatbotHeader');
        let isDragging = false;
        let currentX, currentY, initialX, initialY;
        
        header.addEventListener('mousedown', (e) => {
            isDragging = true;
            initialX = e.clientX - this.window.offsetLeft;
            initialY = e.clientY - this.window.offsetTop;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                
                this.window.style.left = currentX + 'px';
                this.window.style.bottom = 'auto';
                this.window.style.top = currentY + 'px';
            }
        });
        
        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new AIChatbot();
});
