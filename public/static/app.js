// AI Tutor Suite - Main Frontend JavaScript
// الواجهة الأمامية الرئيسية لمنصة التدريب الذكي

class AITutorSuite {
    constructor() {
        this.apiBase = '/api';
        this.ollamaStatus = null;
        this.init();
    }

    // تهيئة التطبيق
    init() {
        console.log('🚀 بدء تشغيل AI Tutor Suite');
        
        // فحص حالة الاتصال عند بدء التطبيق
        this.checkOllamaConnection();
        
        // ربط الأحداث
        this.bindEvents();
        
        // تحديث حالة الاتصال كل 30 ثانية
        setInterval(() => {
            this.checkOllamaConnection();
        }, 30000);
    }

    // ربط أحداث الواجهة
    bindEvents() {
        // زر بدء التجربة
        const startDemoBtn = document.getElementById('startDemo');
        if (startDemoBtn) {
            startDemoBtn.addEventListener('click', this.showDemo.bind(this));
        }

        // زر تحديث الاتصال
        const refreshBtn = document.getElementById('refreshConnection');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', this.checkOllamaConnection.bind(this));
        }

        // زر إنشاء الدورة
        const generateBtn = document.getElementById('generateCourse');
        if (generateBtn) {
            generateBtn.addEventListener('click', this.generateCourse.bind(this));
        }

        // مدخل عنوان الدورة - إرسال بالضغط على Enter
        const courseTitleInput = document.getElementById('courseTitle');
        if (courseTitleInput) {
            courseTitleInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.generateCourse();
                }
            });
        }
    }

    // فحص حالة الاتصال مع Ollama
    async checkOllamaConnection() {
        try {
            const response = await fetch(`${this.apiBase}/ollama/health`);
            const data = await response.json();
            
            this.ollamaStatus = data;
            this.updateConnectionUI(data);
            
            // تحديث حالة الاتصال في الهيدر
            this.updateHeaderStatus(data.status === 'success');
            
        } catch (error) {
            console.error('خطأ في فحص الاتصال:', error);
            this.ollamaStatus = {
                status: 'error',
                message: 'فشل في الاتصال بالخدمة'
            };
            this.updateConnectionUI(this.ollamaStatus);
            this.updateHeaderStatus(false);
        }
    }

    // تحديث واجهة حالة الاتصال
    updateConnectionUI(status) {
        const statusContainer = document.getElementById('ollamaStatus');
        if (!statusContainer) return;

        const isConnected = status.status === 'success';
        const statusColor = isConnected ? 'green' : 'red';
        const statusIcon = isConnected ? 'check-circle' : 'times-circle';
        
        statusContainer.innerHTML = `
            <div class="flex items-center justify-between p-4 rounded-lg border ${isConnected ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}">
                <div class="flex items-center space-x-4 space-x-reverse">
                    <div class="w-12 h-12 bg-${statusColor}-100 rounded-full flex items-center justify-center">
                        <i class="fas fa-${statusIcon} text-${statusColor}-600 text-xl"></i>
                    </div>
                    <div>
                        <h4 class="font-bold text-gray-800">خدمة Ollama</h4>
                        <p class="text-sm text-gray-600">${status.message}</p>
                    </div>
                </div>
                <div class="text-left">
                    <span class="inline-block px-3 py-1 rounded-full text-sm font-medium ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                        ${isConnected ? 'متصل' : 'غير متصل'}
                    </span>
                </div>
            </div>
            
            ${!isConnected ? this.renderTroubleshootingTips() : this.renderSystemInfo()}
        `;
    }

    // تحديث حالة الاتصال في الهيدر
    updateHeaderStatus(isConnected) {
        const headerStatus = document.getElementById('connectionStatus');
        if (!headerStatus) return;

        const statusColor = isConnected ? 'green' : 'red';
        const statusText = isConnected ? 'متصل' : 'غير متصل';
        const animationClass = isConnected ? '' : 'animate-pulse';

        headerStatus.innerHTML = `
            <div class="w-3 h-3 bg-${statusColor}-400 rounded-full ${animationClass}"></div>
            <span class="text-sm">${statusText}</span>
        `;
    }

    // عرض نصائح حل المشاكل
    renderTroubleshootingTips() {
        return `
            <div class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h5 class="font-bold text-gray-800 mb-2 flex items-center">
                    <i class="fas fa-exclamation-triangle text-yellow-600 ml-2"></i>
                    نصائح لحل المشكلة
                </h5>
                <ul class="text-sm text-gray-600 space-y-2">
                    <li class="flex items-start">
                        <i class="fas fa-chevron-left text-gray-400 mt-1 ml-2 text-xs"></i>
                        تأكد من تشغيل Ollama على المنفذ 11434
                    </li>
                    <li class="flex items-start">
                        <i class="fas fa-chevron-left text-gray-400 mt-1 ml-2 text-xs"></i>
                        قم بتثبيت النموذج: <code class="bg-gray-100 px-2 py-1 rounded text-xs">ollama pull llama3.2:3b</code>
                    </li>
                    <li class="flex items-start">
                        <i class="fas fa-chevron-left text-gray-400 mt-1 ml-2 text-xs"></i>
                        تحقق من إعدادات الشبكة والجدار الناري
                    </li>
                    <li class="flex items-start">
                        <i class="fas fa-chevron-left text-gray-400 mt-1 ml-2 text-xs"></i>
                        أعد تشغيل خدمة Ollama إذا لزم الأمر
                    </li>
                </ul>
                <div class="mt-3 pt-3 border-t border-yellow-200">
                    <button onclick="app.testOllamaConnection()" class="bg-yellow-600 hover:bg-yellow-700 text-white font-medium py-2 px-4 rounded text-sm">
                        <i class="fas fa-flask ml-1"></i>
                        اختبار الاتصال
                    </button>
                </div>
            </div>
        `;
    }

    // عرض معلومات النظام
    renderSystemInfo() {
        return `
            <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h5 class="font-bold text-gray-800 mb-2">الوكلاء المتاحة</h5>
                    <ul class="text-sm space-y-1">
                        <li class="flex items-center">
                            <i class="fas fa-check text-green-600 text-xs ml-2"></i>
                            مولد المناهج (Curriculum Agent)
                        </li>
                        <li class="flex items-center">
                            <i class="fas fa-check text-green-600 text-xs ml-2"></i>
                            مولد العروض (Presentation Agent)
                        </li>
                        <li class="flex items-center">
                            <i class="fas fa-check text-green-600 text-xs ml-2"></i>
                            مولد المحتوى (Content Agent)
                        </li>
                        <li class="flex items-center">
                            <i class="fas fa-check text-green-600 text-xs ml-2"></i>
                            المساعد التفاعلي (Interaction Agent)
                        </li>
                    </ul>
                </div>
                <div class="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h5 class="font-bold text-gray-800 mb-2">الإحصائيات</h5>
                    <ul class="text-sm space-y-1">
                        <li>النموذج: llama3.2:3b</li>
                        <li>الحالة: جاهز للاستخدام</li>
                        <li>اللغة: العربية والإنجليزية</li>
                        <li>آخر فحص: ${new Date().toLocaleString('ar')}</li>
                    </ul>
                </div>
            </div>
        `;
    }

    // عرض قسم التجربة السريعة
    showDemo() {
        const demoSection = document.getElementById('demoSection');
        if (demoSection) {
            demoSection.classList.remove('hidden');
            demoSection.scrollIntoView({ behavior: 'smooth' });
            
            // التركيز على مربع النص
            const courseTitleInput = document.getElementById('courseTitle');
            if (courseTitleInput) {
                courseTitleInput.focus();
            }
        }
    }

    // إنشاء دورة تدريبية جديدة
    async generateCourse() {
        const courseTitleInput = document.getElementById('courseTitle');
        if (!courseTitleInput || !courseTitleInput.value.trim()) {
            this.showAlert('يرجى إدخال عنوان الدورة', 'error');
            return;
        }

        const courseTitle = courseTitleInput.value.trim();
        
        // التحقق من حالة الاتصال
        if (!this.ollamaStatus || this.ollamaStatus.status !== 'success') {
            this.showAlert('يجب أن يكون Ollama متصلاً لإنشاء الدورات', 'error');
            return;
        }

        this.showLoading('جاري إنشاء المنهج التدريبي...');

        try {
            // الخطوة 1: إنشاء المنهج
            const curriculumResponse = await fetch(`${this.apiBase}/ollama/curriculum/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ courseTitle })
            });

            if (!curriculumResponse.ok) {
                throw new Error('فشل في إنشاء المنهج');
            }

            const curriculumData = await curriculumResponse.json();
            
            this.updateLoadingMessage('تم إنشاء المنهج! جاري إنشاء العروض التقديمية...');
            
            // الخطوة 2: إنشاء العروض التقديمية لكل وحدة
            const presentations = [];
            for (const [index, module] of curriculumData.data.modules.entries()) {
                this.updateLoadingMessage(`إنشاء العرض التقديمي للوحدة ${index + 1} من ${curriculumData.data.modules.length}...`);
                
                const presentationResponse = await fetch(`${this.apiBase}/ollama/presentation/generate`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        module, 
                        courseContext: curriculumData.data.description 
                    })
                });

                if (presentationResponse.ok) {
                    const presentationData = await presentationResponse.json();
                    presentations.push(presentationData.data);
                }
            }

            this.hideLoading();
            this.showCourseResult(curriculumData.data, presentations);
            
            // مسح مربع النص
            courseTitleInput.value = '';
            
        } catch (error) {
            this.hideLoading();
            console.error('خطأ في إنشاء الدورة:', error);
            this.showAlert('حدث خطأ أثناء إنشاء الدورة. يرجى المحاولة مرة أخرى.', 'error');
        }
    }

    // عرض نتائج إنشاء الدورة
    showCourseResult(curriculum, presentations) {
        const resultContainer = document.getElementById('courseResult');
        if (!resultContainer) return;

        resultContainer.innerHTML = `
            <div class="bg-white rounded-xl shadow-lg p-8">
                <div class="text-center mb-6">
                    <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-check text-green-600 text-2xl"></i>
                    </div>
                    <h3 class="text-2xl font-bold text-gray-800">تم إنشاء الدورة بنجاح!</h3>
                </div>

                <!-- معلومات الدورة -->
                <div class="bg-gradient-to-l from-blue-50 to-purple-50 rounded-lg p-6 mb-6">
                    <h4 class="text-xl font-bold text-gray-800 mb-4">${curriculum.courseTitle}</h4>
                    <p class="text-gray-600 mb-4">${curriculum.description}</p>
                    
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div class="bg-white rounded-lg p-3 shadow-sm">
                            <div class="text-2xl font-bold text-blue-600">${curriculum.modules.length}</div>
                            <div class="text-sm text-gray-600">وحدة تدريبية</div>
                        </div>
                        <div class="bg-white rounded-lg p-3 shadow-sm">
                            <div class="text-2xl font-bold text-purple-600">${curriculum.estimatedHours}</div>
                            <div class="text-sm text-gray-600">ساعة تدريب</div>
                        </div>
                        <div class="bg-white rounded-lg p-3 shadow-sm">
                            <div class="text-2xl font-bold text-green-600">${presentations.length}</div>
                            <div class="text-sm text-gray-600">عرض تقديمي</div>
                        </div>
                        <div class="bg-white rounded-lg p-3 shadow-sm">
                            <div class="text-2xl font-bold text-orange-600">${curriculum.difficultyLevel}</div>
                            <div class="text-sm text-gray-600">مستوى الصعوبة</div>
                        </div>
                    </div>
                </div>

                <!-- الوحدات التدريبية -->
                <div class="mb-6">
                    <h5 class="text-lg font-bold text-gray-800 mb-4">الوحدات التدريبية</h5>
                    <div class="space-y-3">
                        ${curriculum.modules.map((module, index) => `
                            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                <div class="flex items-center justify-between">
                                    <div class="flex-1">
                                        <h6 class="font-bold text-gray-800">${module.title}</h6>
                                        <p class="text-sm text-gray-600 mt-1">${module.description}</p>
                                        <div class="flex items-center space-x-4 space-x-reverse mt-2">
                                            <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${module.estimatedMinutes} دقيقة</span>
                                            <span class="text-xs text-gray-500">${module.topics.length} موضوع</span>
                                        </div>
                                    </div>
                                    <div class="flex space-x-2 space-x-reverse">
                                        ${presentations[index] ? `
                                            <button onclick="app.viewPresentation(${index})" 
                                                    class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm">
                                                <i class="fas fa-eye ml-1"></i>
                                                عرض الشرائح
                                            </button>
                                        ` : ''}
                                        <button onclick="app.generateContent(${index})" 
                                                class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded text-sm">
                                            <i class="fas fa-video ml-1"></i>
                                            إنتاج فيديو
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- الأهداف التعليمية -->
                <div class="mb-6">
                    <h5 class="text-lg font-bold text-gray-800 mb-4">الأهداف التعليمية</h5>
                    <ul class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        ${curriculum.objectives.map(objective => `
                            <li class="flex items-start">
                                <i class="fas fa-check-circle text-green-600 mt-1 ml-2"></i>
                                <span class="text-gray-700">${objective}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>

                <!-- أزرار الإجراءات -->
                <div class="flex flex-wrap gap-4 justify-center pt-6 border-t">
                    <button onclick="app.downloadCurriculum()" class="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg">
                        <i class="fas fa-download ml-2"></i>
                        تحميل المنهج
                    </button>
                    <button onclick="app.exportPresentations()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg">
                        <i class="fas fa-file-powerpoint ml-2"></i>
                        تصدير العروض
                    </button>
                    <button onclick="app.createNewCourse()" class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg">
                        <i class="fas fa-plus ml-2"></i>
                        إنشاء دورة جديدة
                    </button>
                </div>
            </div>
        `;

        // حفظ البيانات للاستخدام اللاحق
        this.currentCurriculum = curriculum;
        this.currentPresentations = presentations;

        resultContainer.classList.remove('hidden');
        resultContainer.scrollIntoView({ behavior: 'smooth' });
    }

    // اختبار الوكلاء المختلفة
    async testAgent(agentType) {
        const testData = {
            curriculum: 'مقدمة في البرمجة',
            presentation: { 
                title: 'أساسيات JavaScript',
                description: 'تعلم أساسيات لغة البرمجة JavaScript',
                topics: ['المتغيرات', 'الدوال', 'الأحداث'],
                learningOutcomes: ['فهم المتغيرات', 'كتابة الدوال'],
                estimatedMinutes: 45,
                order: 1
            },
            content: 'محتوى تجريبي للاختبار',
            interaction: 'ما هي أفضل طرق تعلم البرمجة؟'
        };

        this.showLoading(`اختبار ${this.getAgentName(agentType)}...`);

        try {
            let response;
            switch (agentType) {
                case 'curriculum':
                    response = await fetch(`${this.apiBase}/ollama/curriculum/generate`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ courseTitle: testData.curriculum })
                    });
                    break;
                
                case 'presentation':
                    response = await fetch(`${this.apiBase}/ollama/presentation/generate`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ module: testData.presentation })
                    });
                    break;
                
                case 'content':
                    response = await fetch(`${this.apiBase}/ollama/content/produce`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ presentation: testData.presentation })
                    });
                    break;
                
                case 'interaction':
                    response = await fetch(`${this.apiBase}/ollama/interaction/answer`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            userMessage: testData.interaction,
                            context: { userId: 'test', userRole: 'student' }
                        })
                    });
                    break;
            }

            if (response && response.ok) {
                const data = await response.json();
                this.hideLoading();
                this.showAlert(`✅ ${this.getAgentName(agentType)} يعمل بشكل طبيعي!`, 'success');
                console.log(`نتيجة اختبار ${agentType}:`, data);
            } else {
                throw new Error('فشل في الاختبار');
            }

        } catch (error) {
            this.hideLoading();
            console.error(`خطأ في اختبار ${agentType}:`, error);
            this.showAlert(`❌ فشل اختبار ${this.getAgentName(agentType)}`, 'error');
        }
    }

    // الحصول على اسم الوكيل بالعربية
    getAgentName(agentType) {
        const names = {
            curriculum: 'مولد المناهج',
            presentation: 'مولد العروض التقديمية',
            content: 'مولد المحتوى',
            interaction: 'المساعد التفاعلي'
        };
        return names[agentType] || agentType;
    }

    // اختبار الاتصال مع Ollama
    async testOllamaConnection() {
        this.showLoading('اختبار الاتصال مع Ollama...');

        try {
            const response = await fetch(`${this.apiBase}/ollama/test-connection`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: 'مرحباً، هذا اختبار للاتصال' })
            });

            const data = await response.json();
            this.hideLoading();

            if (data.status === 'success') {
                this.showAlert('✅ تم الاتصال بنجاح! Ollama يعمل بشكل طبيعي', 'success');
                this.checkOllamaConnection(); // إعادة فحص الحالة
            } else {
                this.showAlert('❌ فشل في الاتصال مع Ollama', 'error');
            }

        } catch (error) {
            this.hideLoading();
            console.error('خطأ في اختبار الاتصال:', error);
            this.showAlert('❌ خطأ في اختبار الاتصال', 'error');
        }
    }

    // عرض نافذة التحميل
    showLoading(message = 'جاري المعالجة...') {
        const modal = document.getElementById('loadingModal');
        const messageElement = document.getElementById('loadingMessage');
        
        if (modal && messageElement) {
            messageElement.textContent = message;
            modal.classList.remove('hidden');
        }
    }

    // تحديث رسالة التحميل
    updateLoadingMessage(message) {
        const messageElement = document.getElementById('loadingMessage');
        if (messageElement) {
            messageElement.textContent = message;
        }
    }

    // إخفاء نافذة التحميل
    hideLoading() {
        const modal = document.getElementById('loadingModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    // عرض رسالة تنبيه
    showAlert(message, type = 'info') {
        // إنشاء عنصر التنبيه
        const alertDiv = document.createElement('div');
        const typeColors = {
            success: 'bg-green-100 border-green-400 text-green-700',
            error: 'bg-red-100 border-red-400 text-red-700',
            warning: 'bg-yellow-100 border-yellow-400 text-yellow-700',
            info: 'bg-blue-100 border-blue-400 text-blue-700'
        };

        alertDiv.className = `fixed top-4 right-4 max-w-sm p-4 border rounded-lg shadow-lg z-50 ${typeColors[type]}`;
        alertDiv.innerHTML = `
            <div class="flex items-center justify-between">
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="mr-4 font-bold">×</button>
            </div>
        `;

        document.body.appendChild(alertDiv);

        // إزالة التنبيه تلقائياً بعد 5 ثواني
        setTimeout(() => {
            if (alertDiv && alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // إنشاء دورة جديدة (إعادة تعيين)
    createNewCourse() {
        const resultContainer = document.getElementById('courseResult');
        const courseTitleInput = document.getElementById('courseTitle');
        
        if (resultContainer) {
            resultContainer.classList.add('hidden');
        }
        
        if (courseTitleInput) {
            courseTitleInput.value = '';
            courseTitleInput.focus();
        }

        // مسح البيانات المحفوظة
        this.currentCurriculum = null;
        this.currentPresentations = null;
    }

    // تحميل المنهج كملف JSON
    downloadCurriculum() {
        if (!this.currentCurriculum) return;

        const dataStr = JSON.stringify(this.currentCurriculum, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `منهج_${this.currentCurriculum.courseTitle.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_')}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    // تصدير العروض التقديمية
    exportPresentations() {
        if (!this.currentPresentations || this.currentPresentations.length === 0) return;

        this.currentPresentations.forEach((presentation, index) => {
            const dataStr = JSON.stringify(presentation, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            
            const exportFileDefaultName = `عرض_${presentation.moduleTitle.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_')}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
        });

        this.showAlert('تم تصدير جميع العروض التقديمية', 'success');
    }
}

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    window.app = new AITutorSuite();
});