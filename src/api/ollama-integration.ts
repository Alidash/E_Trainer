// Ollama Integration API - ربط المنصة بخدمة Ollama المحلية
// يدير الاتصال والتكامل مع نماذج الذكاء الاصطناعي المحلية

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { defaultOllamaClient } from '../lib/ollama';
import { curriculumAgent } from '../agents/curriculum-agent';
import { presentationAgent } from '../agents/presentation-agent';
import { contentProductionAgent } from '../agents/content-production-agent';
import { interactionAgent } from '../agents/interaction-agent';

const app = new Hono();

// تمكين CORS للواجهة الأمامية
app.use('*', cors());

/**
 * فحص حالة الاتصال مع Ollama
 */
app.get('/health', async (c) => {
  try {
    const isHealthy = await defaultOllamaClient.checkHealth();
    
    if (isHealthy) {
      return c.json({
        status: 'success',
        message: 'Ollama متصل ويعمل بشكل طبيعي',
        timestamp: new Date().toISOString(),
        endpoint: 'http://localhost:11434'
      });
    } else {
      return c.json({
        status: 'error',
        message: 'فشل في الاتصال بـ Ollama',
        timestamp: new Date().toISOString(),
        troubleshooting: [
          'تأكد من تشغيل Ollama على المنفذ 11434',
          'قم بتثبيت النموذج المطلوب: ollama pull llama3.2:3b',
          'تحقق من إعدادات الشبكة والجدار الناري'
        ]
      }, 503);
    }
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'خطأ في فحص حالة Ollama',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * الحصول على قائمة النماذج المتاحة في Ollama
 */
app.get('/models', async (c) => {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    return c.json({
      status: 'success',
      models: data.models || [],
      count: data.models?.length || 0,
      message: 'تم جلب قائمة النماذج بنجاح'
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في جلب قائمة النماذج',
      error: error instanceof Error ? error.message : 'خطأ غير معروف',
      suggestion: 'تأكد من تشغيل Ollama وتثبيت النماذج المطلوبة'
    }, 500);
  }
});

/**
 * تنزيل نموذج جديد
 */
app.post('/models/pull', async (c) => {
  try {
    const { modelName } = await c.req.json();
    
    if (!modelName) {
      return c.json({
        status: 'error',
        message: 'اسم النموذج مطلوب'
      }, 400);
    }

    // بدء عملية التنزيل (هذه عملية غير متزامنة في Ollama)
    const response = await fetch('http://localhost:11434/api/pull', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: modelName })
    });

    if (!response.ok) {
      throw new Error(`فشل في بدء تنزيل النموذج: ${response.statusText}`);
    }

    return c.json({
      status: 'success',
      message: `بدء تنزيل النموذج: ${modelName}`,
      modelName,
      note: 'عملية التنزيل تتم في الخلفية. استخدم /models للتحقق من التقدم'
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في تنزيل النموذج',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لإنشاء المناهج التدريبية باستخدام Curriculum Agent
 */
app.post('/curriculum/generate', async (c) => {
  try {
    const { courseTitle } = await c.req.json();
    
    if (!courseTitle) {
      return c.json({
        status: 'error',
        message: 'عنوان الدورة مطلوب'
      }, 400);
    }

    console.log(`📚 إنشاء منهج للدورة: ${courseTitle}`);
    const curriculum = await curriculumAgent.generateCurriculum(courseTitle);
    
    return c.json({
      status: 'success',
      message: 'تم إنشاء المنهج بنجاح',
      data: curriculum,
      summary: curriculumAgent.generateSummary(curriculum)
    });
  } catch (error) {
    console.error('خطأ في إنشاء المنهج:', error);
    return c.json({
      status: 'error',
      message: 'فشل في إنشاء المنهج',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لتحديث المناهج الموجودة
 */
app.post('/curriculum/update', async (c) => {
  try {
    const { curriculum, updateRequest } = await c.req.json();
    
    if (!curriculum || !updateRequest) {
      return c.json({
        status: 'error',
        message: 'المنهج الحالي وطلب التحديث مطلوبان'
      }, 400);
    }

    const updatedCurriculum = await curriculumAgent.updateCurriculum(curriculum, updateRequest);
    
    return c.json({
      status: 'success',
      message: 'تم تحديث المنهج بنجاح',
      data: updatedCurriculum,
      summary: curriculumAgent.generateSummary(updatedCurriculum)
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في تحديث المنهج',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لإنشاء العروض التقديمية باستخدام Presentation Agent
 */
app.post('/presentation/generate', async (c) => {
  try {
    const { module, courseContext } = await c.req.json();
    
    if (!module) {
      return c.json({
        status: 'error',
        message: 'بيانات الوحدة التدريبية مطلوبة'
      }, 400);
    }

    console.log(`🎨 إنشاء عرض تقديمي للوحدة: ${module.title}`);
    const presentation = await presentationAgent.generatePresentation(module, courseContext);
    
    return c.json({
      status: 'success',
      message: 'تم إنشاء العرض التقديمي بنجاح',
      data: presentation,
      summary: presentationAgent.generateSummary(presentation)
    });
  } catch (error) {
    console.error('خطأ في إنشاء العرض التقديمي:', error);
    return c.json({
      status: 'error',
      message: 'فشل في إنشاء العرض التقديمي',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لإنشاء شريحة واحدة
 */
app.post('/presentation/slide', async (c) => {
  try {
    const { topic, slideType, context } = await c.req.json();
    
    if (!topic) {
      return c.json({
        status: 'error',
        message: 'موضوع الشريحة مطلوب'
      }, 400);
    }

    const slide = await presentationAgent.generateSingleSlide(topic, slideType, context);
    
    return c.json({
      status: 'success',
      message: 'تم إنشاء الشريحة بنجاح',
      data: slide
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في إنشاء الشريحة',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لإنتاج المحتوى المرئي والصوتي
 */
app.post('/content/produce', async (c) => {
  try {
    const { presentation, ttsConfig, videoConfig } = await c.req.json();
    
    if (!presentation) {
      return c.json({
        status: 'error',
        message: 'بيانات العرض التقديمي مطلوبة'
      }, 400);
    }

    console.log(`🎬 بدء إنتاج المحتوى للعرض: ${presentation.moduleTitle}`);
    const producedVideo = await contentProductionAgent.produceVideoFromPresentation(
      presentation,
      ttsConfig,
      videoConfig
    );
    
    return c.json({
      status: 'success',
      message: 'تم إنتاج المحتوى بنجاح',
      data: producedVideo,
      preview: contentProductionAgent.generateVideoPreview(producedVideo)
    });
  } catch (error) {
    console.error('خطأ في إنتاج المحتوى:', error);
    return c.json({
      status: 'error',
      message: 'فشل في إنتاج المحتوى',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API للتفاعل مع الطلاب - الإجابة على الأسئلة
 */
app.post('/interaction/answer', async (c) => {
  try {
    const { userMessage, context, courseContent } = await c.req.json();
    
    if (!userMessage || !context) {
      return c.json({
        status: 'error',
        message: 'رسالة المستخدم والسياق مطلوبان'
      }, 400);
    }

    const response = await interactionAgent.answerStudentQuestion(
      userMessage,
      context,
      courseContent
    );
    
    return c.json({
      status: 'success',
      message: 'تم الرد على السؤال بنجاح',
      data: {
        question: userMessage,
        answer: response,
        timestamp: new Date().toISOString(),
        context
      }
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في الإجابة على السؤال',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لإنشاء موضوع نقاش
 */
app.post('/interaction/discussion', async (c) => {
  try {
    const { moduleTopic, context } = await c.req.json();
    
    if (!moduleTopic || !context) {
      return c.json({
        status: 'error',
        message: 'موضوع الوحدة والسياق مطلوبان'
      }, 400);
    }

    const discussionPrompt = await interactionAgent.generateDiscussionPrompt(moduleTopic, context);
    
    return c.json({
      status: 'success',
      message: 'تم إنشاء موضوع النقاش بنجاح',
      data: discussionPrompt
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في إنشاء موضوع النقاش',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لإنشاء اختبار سريع
 */
app.post('/interaction/quiz', async (c) => {
  try {
    const { moduleContent, context, questionCount = 5 } = await c.req.json();
    
    if (!moduleContent || !context) {
      return c.json({
        status: 'error',
        message: 'محتوى الوحدة والسياق مطلوبان'
      }, 400);
    }

    const quiz = await interactionAgent.generateQuickQuiz(moduleContent, context, questionCount);
    
    return c.json({
      status: 'success',
      message: 'تم إنشاء الاختبار بنجاح',
      data: {
        questions: quiz,
        totalQuestions: quiz.length,
        estimatedTime: quiz.length * 2 // دقيقتان لكل سؤال
      }
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في إنشاء الاختبار',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لتقييم إجابات الاختبار
 */
app.post('/interaction/evaluate', async (c) => {
  try {
    const { questions, userAnswers, context } = await c.req.json();
    
    if (!questions || !userAnswers || !context) {
      return c.json({
        status: 'error',
        message: 'أسئلة الاختبار وإجابات المستخدم والسياق مطلوبة'
      }, 400);
    }

    const result = await interactionAgent.evaluateQuizAnswers(questions, userAnswers, context);
    
    return c.json({
      status: 'success',
      message: 'تم تقييم الاختبار بنجاح',
      data: result
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في تقييم الاختبار',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API للحصول على إحصائيات التفاعل
 */
app.get('/interaction/stats/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const stats = interactionAgent.getUserInteractionStats(userId);
    
    return c.json({
      status: 'success',
      data: stats,
      message: 'تم جلب الإحصائيات بنجاح'
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل في جلب الإحصائيات',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

/**
 * API لاختبار اتصال مباشر مع Ollama
 */
app.post('/test-connection', async (c) => {
  try {
    const { message } = await c.req.json();
    
    const testMessage = message || 'مرحباً، هل تعمل بشكل صحيح؟';
    
    const response = await defaultOllamaClient.generateResponse([
      { role: 'user', content: testMessage }
    ]);
    
    return c.json({
      status: 'success',
      message: 'تم اختبار الاتصال بنجاح',
      data: {
        input: testMessage,
        output: response,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'فشل اختبار الاتصال',
      error: error instanceof Error ? error.message : 'خطأ غير معروف'
    }, 500);
  }
});

export default app;