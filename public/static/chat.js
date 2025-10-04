// AI Tutor Suite - Interactive Chat Interface
// واجهة المحادثة التفاعلية مع المساعد الذكي

class AITutorChat {
    constructor() {
        this.apiBase = '/api';
        this.messages = [];
        this.isTyping = false;
        this.init();
    }

    // تهيئة واجهة المحادثة
    init() {
        console.log('💬 بدء تشغيل المحادثة التفاعلية');
        this.bindEvents();
        this.addWelcomeMessage();
    }

    // ربط أحداث الواجهة
    bindEvents() {
        // نموذج إرسال الرسالة
        const chatForm = document.getElementById('chatForm');
        if (chatForm) {
            chatForm.addEventListener('submit', this.sendMessage.bind(this));
        }

        // مدخل النص - إرسال بالضغط على Enter
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage(e);
                }
            });
        }
    }

    // إضافة رسالة الترحيب
    addWelcomeMessage() {
        const welcomeMessages = [
            'مرحباً! أنا المساعد التدريبي الذكي. كيف يمكنني مساعدتك اليوم؟',
            'يمكنني مساعدتك في:',
            '• تصميم وتطوير المناهج التدريبية',
            '• إنشاء العروض التقديمية التعليمية',
            '• أساليب التقييم والاختبارات',
            '• طرق التدريس التفاعلية',
            '• حل مشاكل التعلم والتعليم'
        ];

        setTimeout(() => {
            welcomeMessages.forEach((msg, index) => {
                setTimeout(() => {
                    this.addBotMessage(msg);
                }, index * 1000);
            });
        }, 500);
    }

    // إرسال رسالة جديدة
    async sendMessage(event) {
        event.preventDefault();
        
        const chatInput = document.getElementById('chatInput');
        if (!chatInput || !chatInput.value.trim()) return;

        const message = chatInput.value.trim();
        chatInput.value = '';

        // إضافة رسالة المستخدم
        this.addUserMessage(message);

        // إظهار مؤشر الكتابة
        this.showTypingIndicator();

        try {
            // إرسال الرسالة للمساعد الذكي
            const response = await fetch(`${this.apiBase}/ollama/interaction/answer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userMessage: message,
                    context: {
                        userId: 'demo-user',
                        userRole: 'student',
                        preferredLanguage: 'ar'
                    }
                })
            });

            const data = await response.json();
            
            // إخفاء مؤشر الكتابة
            this.hideTypingIndicator();

            if (data.status === 'success') {
                this.addBotMessage(data.data.answer);
            } else {
                this.addBotMessage('أعتذر، واجهت مشكلة في معالجة رسالتك. يرجى المحاولة مرة أخرى.');
            }

        } catch (error) {
            console.error('خطأ في إرسال الرسالة:', error);
            this.hideTypingIndicator();
            this.addBotMessage('أعتذر، حدث خطأ في الاتصال. تأكد من تشغيل Ollama وحاول مرة أخرى.');
        }
    }

    // إضافة رسالة المستخدم
    addUserMessage(text) {
        const messageContainer = document.getElementById('messageContainer');
        if (!messageContainer) return;

        const messageElement = document.createElement('div');
        messageElement.className = 'flex items-start space-x-4 space-x-reverse justify-end';
        messageElement.innerHTML = `
            <div class="bg-purple-600 text-white rounded-lg p-4 max-w-md">
                <p>${this.formatMessage(text)}</p>
                <div class="text-xs text-purple-100 mt-2">${new Date().toLocaleTimeString('ar')}</div>
            </div>
            <div class="bg-purple-600 w-10 h-10 rounded-full flex items-center justify-center text-white">
                <i class="fas fa-user"></i>
            </div>
        `;

        messageContainer.appendChild(messageElement);
        this.scrollToBottom();

        // حفظ الرسالة
        this.messages.push({
            type: 'user',
            text: text,
            timestamp: new Date()
        });
    }

    // إضافة رسالة المساعد الذكي
    addBotMessage(text) {
        const messageContainer = document.getElementById('messageContainer');
        if (!messageContainer) return;

        const messageElement = document.createElement('div');
        messageElement.className = 'flex items-start space-x-4 space-x-reverse';
        messageElement.innerHTML = `
            <div class="bg-purple-100 w-10 h-10 rounded-full flex items-center justify-center">
                <i class="fas fa-robot text-purple-600"></i>
            </div>
            <div class="bg-gray-100 rounded-lg p-4 max-w-md">
                <div class="bot-message">${this.formatMessage(text)}</div>
                <div class="text-xs text-gray-500 mt-2">${new Date().toLocaleTimeString('ar')}</div>
            </div>
        `;

        messageContainer.appendChild(messageElement);
        this.scrollToBottom();

        // تأثير الكتابة التدريجية
        this.typeMessage(messageElement.querySelector('.bot-message'), text);

        // حفظ الرسالة
        this.messages.push({
            type: 'bot',
            text: text,
            timestamp: new Date()
        });
    }

    // تأثير الكتابة التدريجية
    typeMessage(element, text) {
        element.textContent = '';
        let index = 0;
        
        const typeInterval = setInterval(() => {
            if (index < text.length) {
                element.textContent += text.charAt(index);
                index++;
            } else {
                clearInterval(typeInterval);
                element.innerHTML = this.formatMessage(text);
            }
        }, 30);
    }

    // تنسيق النص
    formatMessage(text) {
        // تحويل النصوص إلى HTML مع دعم التنسيق البسيط
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // نص عريض
            .replace(/\*(.*?)\*/g, '<em>$1</em>') // نص مائل
            .replace(/`(.*?)`/g, '<code class="bg-gray-200 px-1 rounded">$1</code>') // كود
            .replace(/\n/g, '<br>') // أسطر جديدة
            .replace(/•/g, '•') // نقاط
            .replace(/(\d+\.)/g, '<strong>$1</strong>'); // ترقيم
    }

    // إظهار مؤشر الكتابة
    showTypingIndicator() {
        const messageContainer = document.getElementById('messageContainer');
        if (!messageContainer || this.isTyping) return;

        this.isTyping = true;
        
        const typingElement = document.createElement('div');
        typingElement.className = 'flex items-start space-x-4 space-x-reverse';
        typingElement.id = 'typingIndicator';
        typingElement.innerHTML = `
            <div class="bg-purple-100 w-10 h-10 rounded-full flex items-center justify-center">
                <i class="fas fa-robot text-purple-600"></i>
            </div>
            <div class="bg-gray-100 rounded-lg p-4">
                <div class="flex items-center space-x-2 space-x-reverse">
                    <div class="typing-dots">
                        <div class="dot"></div>
                        <div class="dot"></div>
                        <div class="dot"></div>
                    </div>
                    <span class="text-sm text-gray-500">يكتب...</span>
                </div>
            </div>
        `;

        messageContainer.appendChild(typingElement);
        this.scrollToBottom();

        // إضافة CSS للنقاط المتحركة
        if (!document.getElementById('typingCSS')) {
            const style = document.createElement('style');
            style.id = 'typingCSS';
            style.textContent = `
                .typing-dots {
                    display: flex;
                    space-x: 2px;
                }
                .typing-dots .dot {
                    width: 6px;
                    height: 6px;
                    background-color: #9CA3AF;
                    border-radius: 50%;
                    animation: typing 1.4s infinite;
                    margin-right: 2px;
                }
                .typing-dots .dot:nth-child(2) {
                    animation-delay: 0.2s;
                }
                .typing-dots .dot:nth-child(3) {
                    animation-delay: 0.4s;
                }
                @keyframes typing {
                    0%, 60%, 100% {
                        transform: translateY(0);
                        opacity: 0.5;
                    }
                    30% {
                        transform: translateY(-10px);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // إخفاء مؤشر الكتابة
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
        this.isTyping = false;
    }

    // التمرير لأسفل المحادثة
    scrollToBottom() {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
        }
    }

    // مسح المحادثة
    clearChat() {
        const messageContainer = document.getElementById('messageContainer');
        if (messageContainer) {
            messageContainer.innerHTML = '';
        }
        this.messages = [];
        this.addWelcomeMessage();
    }

    // تصدير المحادثة
    exportChat() {
        const chatData = {
            title: 'محادثة مع المساعد التدريبي الذكي',
            timestamp: new Date().toISOString(),
            messages: this.messages
        };

        const dataStr = JSON.stringify(chatData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `محادثة_${new Date().toISOString().slice(0,10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    // إحصائيات المحادثة
    getChatStats() {
        const userMessages = this.messages.filter(msg => msg.type === 'user');
        const botMessages = this.messages.filter(msg => msg.type === 'bot');
        
        return {
            totalMessages: this.messages.length,
            userMessages: userMessages.length,
            botMessages: botMessages.length,
            chatDuration: this.messages.length > 0 ? 
                new Date() - this.messages[0].timestamp : 0,
            averageResponseTime: 2000 // تقديري
        };
    }
}

// دوال مساعدة للأزرار السريعة
function quickQuestion(question) {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.value = question;
        chatInput.focus();
        
        // إرسال تلقائي
        if (window.chatApp) {
            const event = new Event('submit');
            document.getElementById('chatForm').dispatchEvent(event);
        }
    }
}

// تهيئة واجهة المحادثة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    window.chatApp = new AITutorChat();
    
    // إضافة أزرار إضافية للمحادثة
    addChatControls();
});

// إضافة أزرار التحكم في المحادثة
function addChatControls() {
    const chatHeader = document.querySelector('.bg-purple-600');
    if (chatHeader) {
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'flex space-x-2 space-x-reverse mt-2';
        controlsDiv.innerHTML = `
            <button onclick="window.chatApp.clearChat()" 
                    class="bg-purple-500 hover:bg-purple-400 text-white text-xs px-3 py-1 rounded">
                <i class="fas fa-trash ml-1"></i>
                مسح المحادثة
            </button>
            <button onclick="window.chatApp.exportChat()" 
                    class="bg-purple-500 hover:bg-purple-400 text-white text-xs px-3 py-1 rounded">
                <i class="fas fa-download ml-1"></i>
                تصدير المحادثة
            </button>
            <button onclick="showChatStats()" 
                    class="bg-purple-500 hover:bg-purple-400 text-white text-xs px-3 py-1 rounded">
                <i class="fas fa-chart-bar ml-1"></i>
                الإحصائيات
            </button>
        `;
        
        chatHeader.appendChild(controlsDiv);
    }
}

// عرض إحصائيات المحادثة
function showChatStats() {
    if (!window.chatApp) return;
    
    const stats = window.chatApp.getChatStats();
    const duration = Math.round(stats.chatDuration / 60000); // بالدقائق
    
    alert(`📊 إحصائيات المحادثة:
    
🔢 إجمالي الرسائل: ${stats.totalMessages}
👤 رسائل المستخدم: ${stats.userMessages}
🤖 رسائل المساعد: ${stats.botMessages}
⏱️ مدة المحادثة: ${duration} دقيقة
    
شكراً لاستخدام المساعد التدريبي الذكي!`);
}