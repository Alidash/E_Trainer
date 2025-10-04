// Presentation Agent - مولد العروض التقديمية الذكي
// يقوم بإنشاء شرائح احترافية للوحدات التدريبية

import { OllamaClient } from '../lib/ollama';
import { CurriculumModule } from './curriculum-agent';

export interface Slide {
  slideNumber: number;
  title: string;
  content: string;
  bulletPoints: string[];
  speakerNotes: string;
  visualSuggestions: string;
  slideType: 'intro' | 'content' | 'example' | 'summary' | 'quiz';
}

export interface PresentationData {
  moduleTitle: string;
  totalSlides: number;
  estimatedDuration: number;
  slides: Slide[];
  speakerGuidelines: string[];
}

export class PresentationAgent {
  private ollamaClient: OllamaClient;

  constructor(ollamaClient?: OllamaClient) {
    this.ollamaClient = ollamaClient || new OllamaClient({
      baseUrl: 'http://localhost:11434',
      model: 'llama3.2:3b',
      temperature: 0.6,
      maxTokens: 3000
    });
  }

  /**
   * إنشاء عرض تقديمي شامل للوحدة التدريبية
   */
  async generatePresentation(
    module: CurriculumModule,
    courseContext?: string
  ): Promise<PresentationData> {
    try {
      console.log(`🎨 بدء إنشاء العرض التقديمي للوحدة: ${module.title}`);

      const systemPrompt = `أنت خبير عالمي في تصميم العروض التقديمية التعليمية والتدريبية. تتمتع بخبرة 15 عامًا في إنشاء محتوى تفاعلي وجذاب.

المعايير المطلوبة:
1. إنشاء شرائح منظمة وجذابة بصرياً
2. توزيع المحتوى بطريقة منطقية وسهلة الفهم
3. إضافة ملاحظات شاملة للمحاضر
4. اقتراح عناصر بصرية ورسوم بيانية مناسبة
5. تنويع أنواع الشرائح (مقدمة، محتوى، أمثلة، خلاصة)
6. كتابة محتوى واضح ومباشر
7. إضافة أنشطة تفاعلية صغيرة
8. تحديد التوقيت المناسب لكل شريحة

اجعل المحتوى باللغة العربية وتأكد من الجودة العالية.`;

      const userPrompt = `قم بإنشاء عرض تقديمي احترافي وشامل للوحدة التدريبية التالية:

**عنوان الوحدة:** ${module.title}
**وصف الوحدة:** ${module.description}
**المدة المقدرة:** ${module.estimatedMinutes} دقيقة
**المواضيع المطلوب تغطيتها:**
${module.topics.map((topic, index) => `${index + 1}. ${topic}`).join('\n')}

**نتائج التعلم المتوقعة:**
${module.learningOutcomes.map((outcome, index) => `${index + 1}. ${outcome}`).join('\n')}

${courseContext ? `**سياق الدورة:** ${courseContext}` : ''}

يجب أن يكون الرد بصيغة JSON صحيحة مع الهيكل التالي تماماً:
{
  "moduleTitle": "عنوان الوحدة",
  "totalSlides": عدد الشرائح,
  "estimatedDuration": المدة بالدقائق,
  "slides": [
    {
      "slideNumber": 1,
      "title": "عنوان الشريحة",
      "content": "المحتوى الرئيسي للشريحة (100-200 كلمة)",
      "bulletPoints": ["نقطة مهمة 1", "نقطة مهمة 2", "نقطة مهمة 3"],
      "speakerNotes": "ملاحظات المحاضر ونصائح العرض (150-250 كلمة)",
      "visualSuggestions": "اقتراحات للعناصر البصرية والرسوم والصور",
      "slideType": "intro"
    }
  ],
  "speakerGuidelines": [
    "إرشاد عام للمحاضر 1",
    "إرشاد عام للمحاضر 2"
  ]
}

أنواع الشرائح المطلوبة:
- intro: شريحة مقدمة
- content: شريحة محتوى رئيسي  
- example: شريحة أمثلة عملية
- summary: شريحة خلاصة
- quiz: شريحة نشاط تفاعلي`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      const cleanedResponse = this.cleanJsonResponse(response);
      const presentation = JSON.parse(cleanedResponse);

      // التحقق من صحة البيانات
      this.validatePresentation(presentation);

      // ترقيم الشرائح تلقائياً
      presentation.slides.forEach((slide: Slide, index: number) => {
        slide.slideNumber = index + 1;
      });

      console.log(`✅ تم إنشاء العرض التقديمي بنجاح مع ${presentation.totalSlides} شريحة`);
      return presentation;

    } catch (error) {
      console.error('❌ خطأ في إنشاء العرض التقديمي:', error);
      throw new Error(`فشل في إنشاء العرض التقديمي: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * إنشاء شريحة واحدة بناءً على موضوع محدد
   */
  async generateSingleSlide(
    topic: string,
    slideType: Slide['slideType'] = 'content',
    context?: string
  ): Promise<Slide> {
    try {
      const systemPrompt = `أنت خبير في تصميم الشرائح التعليمية الفردية.
      
قم بإنشاء شريحة واحدة عالية الجودة حول الموضوع المطلوب.`;

      const userPrompt = `قم بإنشاء شريحة ${slideType} حول الموضوع: "${topic}"
      
${context ? `السياق: ${context}` : ''}

الرد بصيغة JSON للشريحة فقط:
{
  "slideNumber": 1,
  "title": "عنوان الشريحة",
  "content": "المحتوى الرئيسي",
  "bulletPoints": ["نقطة 1", "نقطة 2", "نقطة 3"],
  "speakerNotes": "ملاحظات المحاضر",
  "visualSuggestions": "اقتراحات بصرية",
  "slideType": "${slideType}"
}`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      const cleanedResponse = this.cleanJsonResponse(response);
      return JSON.parse(cleanedResponse);

    } catch (error) {
      console.error('❌ خطأ في إنشاء الشريحة:', error);
      throw new Error(`فشل في إنشاء الشريحة: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * تحويل العرض التقديمي إلى نص مقروء للTTS
   */
  generateSpeakerScript(presentation: PresentationData): string {
    const script: string[] = [];
    
    script.push(`مرحباً بكم في وحدة ${presentation.moduleTitle}`);
    script.push('');

    presentation.slides.forEach((slide, index) => {
      script.push(`الشريحة رقم ${slide.slideNumber}: ${slide.title}`);
      script.push('');
      script.push(slide.content);
      
      if (slide.bulletPoints.length > 0) {
        script.push('النقاط الرئيسية:');
        slide.bulletPoints.forEach(point => {
          script.push(`- ${point}`);
        });
      }
      
      script.push('');
      script.push('---');
      script.push('');
    });

    script.push('شكراً لكم على المتابعة. هذا ما انتهينا إليه في هذه الوحدة.');
    
    return script.join('\n');
  }

  /**
   * إنشاء ملف HTML للعرض التقديمي
   */
  generateHTMLPresentation(presentation: PresentationData): string {
    const slides = presentation.slides.map(slide => `
      <div class="slide" data-slide="${slide.slideNumber}">
        <div class="slide-header">
          <h2>${slide.title}</h2>
          <span class="slide-number">${slide.slideNumber} / ${presentation.totalSlides}</span>
        </div>
        <div class="slide-content">
          <p>${slide.content}</p>
          ${slide.bulletPoints.length > 0 ? `
            <ul class="bullet-points">
              ${slide.bulletPoints.map(point => `<li>${point}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
        <div class="slide-footer">
          <div class="visual-hint">${slide.visualSuggestions}</div>
        </div>
        <div class="speaker-notes" style="display: none;">
          <h4>ملاحظات المحاضر:</h4>
          <p>${slide.speakerNotes}</p>
        </div>
      </div>
    `).join('\n');

    return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${presentation.moduleTitle}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; }
        .slide { 
            width: 90%; max-width: 800px; margin: 20px auto; 
            background: white; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            padding: 30px; min-height: 500px; display: flex; flex-direction: column;
        }
        .slide-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #e0e0e0; padding-bottom: 10px; }
        .slide-header h2 { color: #2c3e50; font-size: 1.8em; }
        .slide-number { background: #3498db; color: white; padding: 5px 10px; border-radius: 15px; font-size: 0.9em; }
        .slide-content { flex-grow: 1; }
        .slide-content p { font-size: 1.1em; line-height: 1.6; color: #333; margin-bottom: 15px; }
        .bullet-points { margin: 15px 0; }
        .bullet-points li { margin: 8px 0; font-size: 1em; color: #555; }
        .slide-footer { margin-top: 20px; padding-top: 15px; border-top: 1px solid #e0e0e0; }
        .visual-hint { font-style: italic; color: #666; font-size: 0.9em; background: #f8f9fa; padding: 10px; border-radius: 5px; }
        .speaker-notes { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin-top: 15px; }
        @media print { .slide { page-break-after: always; box-shadow: none; border: 1px solid #ddd; } }
    </style>
</head>
<body>
    <div class="presentation-title" style="text-align: center; padding: 20px; background: #2c3e50; color: white; margin-bottom: 20px;">
        <h1>${presentation.moduleTitle}</h1>
        <p>المدة المقدرة: ${presentation.estimatedDuration} دقيقة</p>
    </div>
    
    ${slides}
    
    <script>
        // إضافة وظائف تفاعلية للعرض
        document.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                // الانتقال للشريحة التالية
            } else if (e.key === 'ArrowLeft') {
                // الرجوع للشريحة السابقة
            } else if (e.key === 'n') {
                // إظهار/إخفاء ملاحظات المحاضر
                document.querySelectorAll('.speaker-notes').forEach(notes => {
                    notes.style.display = notes.style.display === 'none' ? 'block' : 'none';
                });
            }
        });
    </script>
</body>
</html>`;
  }

  /**
   * إنشاء ملخص العرض التقديمي
   */
  generateSummary(presentation: PresentationData): string {
    return [
      `🎨 **${presentation.moduleTitle}**`,
      `📊 إجمالي الشرائح: ${presentation.totalSlides}`,
      `⏱️ المدة المقدرة: ${presentation.estimatedDuration} دقيقة`,
      '',
      '📋 محتويات العرض:',
      ...presentation.slides.map(slide => 
        `${slide.slideNumber}. ${slide.title} (${slide.slideType})`
      ),
      '',
      '💡 إرشادات المحاضر:',
      ...presentation.speakerGuidelines.map(guide => `• ${guide}`)
    ].join('\n');
  }

  /**
   * تنظيف استجابة JSON من النصوص الإضافية
   */
  private cleanJsonResponse(response: string): string {
    const jsonStart = response.indexOf('{');
    const jsonEnd = response.lastIndexOf('}') + 1;
    
    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error('لم يتم العثور على JSON صحيح في الاستجابة');
    }
    
    return response.slice(jsonStart, jsonEnd);
  }

  /**
   * التحقق من صحة بيانات العرض التقديمي
   */
  private validatePresentation(presentation: any): void {
    if (!presentation.moduleTitle || typeof presentation.moduleTitle !== 'string') {
      throw new Error('عنوان الوحدة مطلوب');
    }

    if (!Array.isArray(presentation.slides) || presentation.slides.length === 0) {
      throw new Error('شرائح العرض مطلوبة ويجب أن تكون مصفوفة غير فارغة');
    }

    presentation.slides.forEach((slide: any, index: number) => {
      if (!slide.title || typeof slide.title !== 'string') {
        throw new Error(`عنوان الشريحة ${index + 1} مطلوب`);
      }

      if (!slide.content || typeof slide.content !== 'string') {
        throw new Error(`محتوى الشريحة ${index + 1} مطلوب`);
      }

      if (!Array.isArray(slide.bulletPoints)) {
        throw new Error(`النقاط الرئيسية للشريحة ${index + 1} يجب أن تكون مصفوفة`);
      }
    });
  }
}

// إنشاء instance افتراضي للاستخدام السريع
export const presentationAgent = new PresentationAgent();