<!-- AI Chatbot Widget (Gemini API) -->
<button class="chatbot-trigger" id="chatbotTrigger" aria-label="AI Asistan">
    <svg class="chat-icon" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
        <path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z"/>
    </svg>
    <svg class="close-icon" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
    </svg>
    <span class="chatbot-badge" id="chatbotBadge" style="display: none;">1</span>
</button>

<div class="chatbot-window" id="chatbotWindow">
    <!-- Header -->
    <div class="chatbot-header" id="chatbotHeader">
        <div class="chatbot-avatar">🤖</div>
        <div class="chatbot-info">
            <h3>AI Asistan</h3>
            <p>Çevrimiçi</p>
        </div>
        <div class="chatbot-actions">
            <button class="chatbot-action-btn" id="chatbotRefresh" title="Sohbeti Sıfırla">
                <svg fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                </svg>
            </button>
        </div>
    </div>
    
    <!-- Body -->
    <div class="chatbot-body" id="chatbotBody">
        <div class="chatbot-messages" id="chatbotMessages">
            <!-- Welcome Message -->
            <div class="chatbot-message bot">
                <div class="chatbot-message-avatar">AI</div>
                <div class="chatbot-message-content">
                    <div class="chatbot-message-bubble">
                        👋 Merhaba! Ben AI asistanınızım. Size nasıl yardımcı olabilirim?
                    </div>
                    <div class="chatbot-message-time" id="welcomeTime"></div>
                </div>
            </div>
            
            <!-- Quick Replies -->
            <div class="chatbot-quick-replies" id="quickReplies">
                <button class="chatbot-quick-reply" data-message="Ürünler hakkında bilgi almak istiyorum">📚 Ürünlerimiz</button>
                <button class="chatbot-quick-reply" data-message="Nasıl sipariş verebilirim?">🛒 Sipariş</button>
                <button class="chatbot-quick-reply" data-message="Ödeme yöntemleri nelerdir?">💳 Ödeme</button>
                <button class="chatbot-quick-reply" data-message="İletişim bilgileriniz">📞 İletişim</button>
            </div>
        </div>
    </div>
    
    <!-- Footer -->
    <div class="chatbot-footer">
        <div class="chatbot-input-group">
            <input 
                type="text" 
                class="chatbot-input" 
                id="chatbotInput" 
                placeholder="Mesajınızı yazın..."
                maxlength="500"
            >
            <button class="chatbot-send-btn" id="chatbotSend" disabled>
                <svg fill="currentColor" viewBox="0 0 24 24">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
            </button>
        </div>
    </div>
    
    <div class="chatbot-powered">
        Powered by <a href="https://ai.google.dev/" target="_blank">Google Gemini</a>
    </div>
</div>

<script>
// Initialize welcome time
document.getElementById('welcomeTime').textContent = new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit'
});
</script>
