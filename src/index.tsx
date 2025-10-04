// AI Tutor Suite - Main Application Entry Point
// منصة التدريب الذكي المتكاملة مع Ollama

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serveStatic } from 'hono/cloudflare-workers';

// Import API routes
import ollamaIntegration from './api/ollama-integration';
import authRoutes from './api/auth-routes';

type Bindings = {
  DB?: D1Database;
  KV?: KVNamespace;
  R2?: R2Bucket;
}

const app = new Hono<{ Bindings: Bindings }>();

// Middleware setup
app.use('*', logger());
app.use('/api/*', cors({
  origin: ['http://localhost:3000', 'https://*.pages.dev'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}));

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }));

// API Routes
app.route('/api/ollama', ollamaIntegration);
app.route('/api/auth', authRoutes);

// Health check for the main application
app.get('/api/health', async (c) => {
  return c.json({
    status: 'success',
    message: 'AI Tutor Suite يعمل بشكل طبيعي',
    version: '1.0.0',
    features: [
      'Curriculum Agent - مولد المناهج الذكي',
      'Presentation Agent - مولد العروض التقديمية',
      'Content Production Agent - مولد المحتوى المرئي والصوتي',
      'Interaction Agent - المساعد التفاعلي الذكي',
      'Ollama Integration - ربط مع نماذج الذكاء الاصطناعي المحلية'
    ],
    timestamp: new Date().toISOString()
  });
});

// Main dashboard route
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>AI Tutor Suite - منصة التدريب الذكي</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
          tailwind.config = {
            theme: {
              extend: {
                fontFamily: {
                  'arabic': ['Tahoma', 'Arial', 'sans-serif']
                }
              }
            }
          }
        </script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          body { font-family: 'Tahoma', 'Arial', sans-serif; }
          .gradient-bg { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
          .card-hover { transition: transform 0.3s ease; }
          .card-hover:hover { transform: translateY(-5px); }
          .rtl-flip { transform: scaleX(-1); }
        </style>
    </head>
    <body class="bg-gray-50 font-arabic">
        <!-- Header -->
        <header class="gradient-bg text-white shadow-lg">
            <div class="container mx-auto px-6 py-8">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4 space-x-reverse">
                        <i class="fas fa-brain text-4xl"></i>
                        <div>
                            <h1 class="text-3xl font-bold">AI Tutor Suite</h1>
                            <p class="text-blue-100">منصة التدريب الذكي المتكاملة</p>
                        </div>
                    </div>
                    <div class="flex items-center space-x-4 space-x-reverse">
                        <div id="connectionStatus" class="flex items-center space-x-2 space-x-reverse">
                            <div class="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                            <span class="text-sm">جاري الفحص...</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="container mx-auto px-6 py-12">
            <!-- Welcome Section -->
            <section class="text-center mb-12">
                <h2 class="text-4xl font-bold text-gray-800 mb-4">مرحباً بكم في مستقبل التعليم</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                    منصة متكاملة تستخدم الذكاء الاصطناعي لإنشاء دورات تدريبية احترافية تلقائياً، 
                    من تصميم المناهج إلى إنتاج الفيديوهات والتفاعل مع الطلاب
                </p>
                <button id="startDemo" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg shadow-lg hover:shadow-xl transition-all duration-300">
                    <i class="fas fa-play ml-2"></i>
                    ابدأ التجربة الآن
                </button>
            </section>

            <!-- Features Grid -->
            <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                <!-- Curriculum Agent -->
                <div class="bg-white rounded-xl shadow-lg p-6 card-hover">
                    <div class="text-center mb-4">
                        <div class="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="fas fa-book text-green-600 text-2xl"></i>
                        </div>
                        <h3 class="text-xl font-bold text-gray-800">مولد المناهج</h3>
                    </div>
                    <p class="text-gray-600 text-center mb-4">
                        إنشاء مناهج تدريبية شاملة ومنظمة تلقائياً بناءً على عنوان الدورة فقط
                    </p>
                    <button class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors" 
                            onclick="testAgent('curriculum')">
                        <i class="fas fa-cog ml-2"></i>
                        اختبار المولد
                    </button>
                </div>

                <!-- Presentation Agent -->
                <div class="bg-white rounded-xl shadow-lg p-6 card-hover">
                    <div class="text-center mb-4">
                        <div class="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="fas fa-presentation text-blue-600 text-2xl"></i>
                        </div>
                        <h3 class="text-xl font-bold text-gray-800">مولد العروض</h3>
                    </div>
                    <p class="text-gray-600 text-center mb-4">
                        تحويل المناهج إلى عروض تقديمية احترافية مع شرائح تفاعلية وملاحظات للمحاضر
                    </p>
                    <button class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                            onclick="testAgent('presentation')">
                        <i class="fas fa-cog ml-2"></i>
                        اختبار المولد
                    </button>
                </div>

                <!-- Content Production Agent -->
                <div class="bg-white rounded-xl shadow-lg p-6 card-hover">
                    <div class="text-center mb-4">
                        <div class="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="fas fa-video text-purple-600 text-2xl"></i>
                        </div>
                        <h3 class="text-xl font-bold text-gray-800">مولد المحتوى</h3>
                    </div>
                    <p class="text-gray-600 text-center mb-4">
                        تحويل العروض إلى فيديوهات تدريبية كاملة مع تحويل النص إلى كلام وتزامن الصوت
                    </p>
                    <button class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                            onclick="testAgent('content')">
                        <i class="fas fa-cog ml-2"></i>
                        اختبار المولد
                    </button>
                </div>

                <!-- Interaction Agent -->
                <div class="bg-white rounded-xl shadow-lg p-6 card-hover">
                    <div class="text-center mb-4">
                        <div class="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="fas fa-comments text-orange-600 text-2xl"></i>
                        </div>
                        <h3 class="text-xl font-bold text-gray-800">المساعد التفاعلي</h3>
                    </div>
                    <p class="text-gray-600 text-center mb-4">
                        دعم الطلاب والإجابة على أسئلتهم وإنشاء اختبارات ومواضيع نقاش تفاعلية
                    </p>
                    <button class="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                            onclick="testAgent('interaction')">
                        <i class="fas fa-cog ml-2"></i>
                        اختبار المساعد
                    </button>
                </div>
            </section>

            <!-- Ollama Connection Status -->
            <section class="bg-white rounded-xl shadow-lg p-8 mb-12">
                <div class="flex items-center justify-between mb-6">
                    <h3 class="text-2xl font-bold text-gray-800 flex items-center">
                        <i class="fas fa-server ml-3"></i>
                        حالة الاتصال مع Ollama
                    </h3>
                    <button id="refreshConnection" class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">
                        <i class="fas fa-sync-alt"></i>
                        تحديث
                    </button>
                </div>
                <div id="ollamaStatus" class="space-y-4">
                    <!-- سيتم ملؤها بـ JavaScript -->
                </div>
            </section>

            <!-- Quick Demo Section -->
            <section id="demoSection" class="bg-gradient-to-l from-blue-50 to-purple-50 rounded-xl p-8 hidden">
                <h3 class="text-2xl font-bold text-gray-800 mb-6 text-center">
                    <i class="fas fa-magic ml-3"></i>
                    تجربة سريعة - إنشاء دورة تدريبية
                </h3>
                
                <div class="max-w-2xl mx-auto">
                    <div class="mb-6">
                        <label class="block text-gray-700 text-sm font-bold mb-2">
                            اكتب عنوان الدورة التدريبية:
                        </label>
                        <input type="text" id="courseTitle" 
                               class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               placeholder="مثال: مقدمة في تحليل البيانات باستخدام Python">
                    </div>
                    
                    <button id="generateCourse" class="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-lg text-lg shadow-lg transition-all duration-300">
                        <i class="fas fa-robot ml-2"></i>
                        إنشاء الدورة بالذكاء الاصطناعي
                    </button>
                </div>

                <div id="courseResult" class="mt-8 hidden">
                    <!-- سيتم ملؤها بنتائج الإنشاء -->
                </div>
            </section>
        </main>

        <!-- Footer -->
        <footer class="gradient-bg text-white py-8 mt-12">
            <div class="container mx-auto px-6 text-center">
                <p class="mb-4">© 2024 AI Tutor Suite - منصة التدريب الذكي المتكاملة</p>
                <p class="text-blue-100">مدعوم بتقنية Ollama والذكاء الاصطناعي المحلي</p>
            </div>
        </footer>

        <!-- Loading Modal -->
        <div id="loadingModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center hidden z-50">
            <div class="bg-white rounded-xl p-8 text-center max-w-md mx-4">
                <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <h4 class="text-xl font-bold text-gray-800 mb-2">جاري المعالجة...</h4>
                <p id="loadingMessage" class="text-gray-600">يرجى الانتظار بينما يقوم الذكاء الاصطناعي بالعمل</p>
            </div>
        </div>

        <script src="/static/app.js"></script>
    </body>
    </html>
  `);
});

// Course management routes
app.get('/courses', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>إدارة الدورات - AI Tutor Suite</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    </head>
    <body class="bg-gray-50 font-arabic">
        <div class="min-h-screen">
            <nav class="bg-blue-800 text-white shadow-lg">
                <div class="container mx-auto px-6 py-4">
                    <div class="flex items-center justify-between">
                        <a href="/" class="flex items-center space-x-4 space-x-reverse">
                            <i class="fas fa-brain text-2xl"></i>
                            <span class="text-xl font-bold">AI Tutor Suite</span>
                        </a>
                        <nav class="space-x-6 space-x-reverse">
                            <a href="/" class="hover:text-blue-200">الرئيسية</a>
                            <a href="/courses" class="hover:text-blue-200">الدورات</a>
                            <a href="/chat" class="hover:text-blue-200">المساعد الذكي</a>
                        </nav>
                    </div>
                </div>
            </nav>

            <main class="container mx-auto px-6 py-12">
                <h1 class="text-3xl font-bold text-gray-800 mb-8">إدارة الدورات التدريبية</h1>
                
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Course Creation Panel -->
                    <div class="lg:col-span-2 bg-white rounded-xl shadow-lg p-8">
                        <h2 class="text-2xl font-bold text-gray-800 mb-6">إنشاء دورة جديدة</h2>
                        
                        <form id="createCourseForm" class="space-y-6">
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">عنوان الدورة</label>
                                <input type="text" id="newCourseTitle" required
                                       class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                       placeholder="أدخل عنوان الدورة...">
                            </div>
                            
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">وصف مختصر (اختياري)</label>
                                <textarea id="courseDescription" rows="3"
                                         class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                         placeholder="وصف مختصر عن الدورة..."></textarea>
                            </div>
                            
                            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg">
                                <i class="fas fa-plus ml-2"></i>
                                إنشاء المنهج والعروض التقديمية
                            </button>
                        </form>
                        
                        <div id="creationProgress" class="mt-8 hidden">
                            <!-- Progress will be shown here -->
                        </div>
                    </div>

                    <!-- Courses List -->
                    <div class="bg-white rounded-xl shadow-lg p-8">
                        <h3 class="text-xl font-bold text-gray-800 mb-6">الدورات الحالية</h3>
                        <div id="coursesList" class="space-y-4">
                            <p class="text-gray-500 text-center">لا توجد دورات حالياً</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>

        <script src="/static/courses.js"></script>
    </body>
    </html>
  `);
});

// Interactive chat with AI tutor
app.get('/chat', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>المساعد الذكي - AI Tutor Suite</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    </head>
    <body class="bg-gray-50 font-arabic">
        <div class="min-h-screen">
            <nav class="bg-purple-800 text-white shadow-lg">
                <div class="container mx-auto px-6 py-4">
                    <div class="flex items-center justify-between">
                        <a href="/" class="flex items-center space-x-4 space-x-reverse">
                            <i class="fas fa-brain text-2xl"></i>
                            <span class="text-xl font-bold">AI Tutor Suite</span>
                        </a>
                        <nav class="space-x-6 space-x-reverse">
                            <a href="/" class="hover:text-purple-200">الرئيسية</a>
                            <a href="/courses" class="hover:text-purple-200">الدورات</a>
                            <a href="/chat" class="hover:text-purple-200">المساعد الذكي</a>
                        </nav>
                    </div>
                </div>
            </nav>

            <main class="container mx-auto px-6 py-8">
                <div class="max-w-4xl mx-auto">
                    <div class="bg-white rounded-xl shadow-lg h-96 flex flex-col">
                        <!-- Chat Header -->
                        <div class="bg-purple-600 text-white px-6 py-4 rounded-t-xl">
                            <h2 class="text-xl font-bold flex items-center">
                                <i class="fas fa-robot ml-3"></i>
                                المساعد التدريبي الذكي
                            </h2>
                            <p class="text-purple-100 text-sm">اسأل أي سؤال حول التعليم والتدريب</p>
                        </div>

                        <!-- Chat Messages -->
                        <div id="chatMessages" class="flex-1 p-6 overflow-y-auto">
                            <div class="space-y-4" id="messageContainer">
                                <div class="flex items-start space-x-4 space-x-reverse">
                                    <div class="bg-purple-100 w-10 h-10 rounded-full flex items-center justify-center">
                                        <i class="fas fa-robot text-purple-600"></i>
                                    </div>
                                    <div class="bg-gray-100 rounded-lg p-4 max-w-md">
                                        <p>مرحباً! أنا المساعد التدريبي الذكي. كيف يمكنني مساعدتك اليوم؟</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Chat Input -->
                        <div class="border-t px-6 py-4">
                            <form id="chatForm" class="flex space-x-4 space-x-reverse">
                                <input type="text" id="chatInput" 
                                       class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                       placeholder="اكتب سؤالك هنا...">
                                <button type="submit" class="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </form>
                        </div>
                    </div>
                    
                    <!-- Quick Actions -->
                    <div class="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button onclick="quickQuestion('كيف أنشئ دورة تدريبية فعالة؟')" class="bg-blue-100 hover:bg-blue-200 p-4 rounded-lg text-right">
                            <i class="fas fa-question-circle text-blue-600 mb-2"></i>
                            <p class="font-medium">كيف أنشئ دورة تدريبية فعالة؟</p>
                        </button>
                        <button onclick="quickQuestion('ما أفضل طرق التقييم للطلاب؟')" class="bg-green-100 hover:bg-green-200 p-4 rounded-lg text-right">
                            <i class="fas fa-clipboard-check text-green-600 mb-2"></i>
                            <p class="font-medium">ما أفضل طرق التقييم للطلاب؟</p>
                        </button>
                        <button onclick="quickQuestion('كيف أجعل التدريب أكثر تفاعلاً؟')" class="bg-orange-100 hover:bg-orange-200 p-4 rounded-lg text-right">
                            <i class="fas fa-users text-orange-600 mb-2"></i>
                            <p class="font-medium">كيف أجعل التدريب أكثر تفاعلاً؟</p>
                        </button>
                    </div>
                </div>
            </main>
        </div>

        <script src="/static/chat.js"></script>
    </body>
    </html>
  `);
});

export default app;