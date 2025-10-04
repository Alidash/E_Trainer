// Curriculum Agent - مولد المناهج التدريبية الذكي
// يقوم بتحليل عنوان الدورة وإنشاء منهج شامل ومنظم

import { OllamaClient } from '../lib/ollama';

export interface CurriculumModule {
  title: string;
  description: string;
  order: number;
  estimatedMinutes: number;
  topics: string[];
  learningOutcomes: string[];
}

export interface GeneratedCurriculum {
  courseTitle: string;
  description: string;
  objectives: string[];
  targetAudience: string;
  prerequisites: string[];
  estimatedHours: number;
  difficultyLevel: 'مبتدئ' | 'متوسط' | 'متقدم';
  modules: CurriculumModule[];
}

export class CurriculumAgent {
  private ollamaClient: OllamaClient;

  constructor(ollamaClient?: OllamaClient) {
    this.ollamaClient = ollamaClient || new OllamaClient({
      baseUrl: 'http://localhost:11434',
      model: 'llama3.2:3b',
      temperature: 0.5,
      maxTokens: 3000
    });
  }

  /**
   * إنشاء منهج تدريبي شامل بناءً على عنوان الدورة
   */
  async generateCurriculum(courseTitle: string): Promise<GeneratedCurriculum> {
    try {
      console.log(`🎓 بدء إنشاء المنهج للدورة: ${courseTitle}`);

      const systemPrompt = `أنت خبير عالمي في تصميم المناهج التدريبية والتعليمية. تتمتع بخبرة 20 عامًا في التعليم والتدريب.

المطلوب منك إنشاء منهج تدريبي شامل ومتقن للدورة التالية:

المعايير المطلوبة:
1. تحليل عميق لعنوان الدورة لفهم المجال والمستوى المطلوب
2. تحديد 3-5 أهداف تعليمية واضحة وقابلة للقياس
3. تحديد الفئة المستهدفة بدقة
4. تحديد المتطلبات المسبقة إن وجدت
5. تقسيم المحتوى إلى 4-8 وحدات تعليمية منطقية
6. ترتيب الوحدات بتسلسل تدريجي من البسيط للمعقد
7. تحديد مدة زمنية واقعية لكل وحدة (30-90 دقيقة)
8. تحديد 3-6 مواضيع رئيسية لكل وحدة
9. تحديد نتائج التعلم المتوقعة لكل وحدة

اجعل الرد دقيقًا ومهنيًا باللغة العربية مع هيكل JSON محدد.`;

      const userPrompt = `قم بإنشاء منهج تدريبي احترافي وشامل للدورة التالية:

"${courseTitle}"

يجب أن يكون الرد بصيغة JSON صحيحة مع الهيكل التالي تماماً:
{
  "courseTitle": "عنوان الدورة",
  "description": "وصف شامل ومفصل للدورة (100-200 كلمة)",
  "objectives": ["هدف تعليمي 1", "هدف تعليمي 2", "هدف تعليمي 3"],
  "targetAudience": "الفئة المستهدفة بالتفصيل",
  "prerequisites": ["متطلب 1", "متطلب 2"] او [],
  "estimatedHours": رقم المدة بالساعات,
  "difficultyLevel": "مبتدئ" او "متوسط" او "متقدم",
  "modules": [
    {
      "title": "عنوان الوحدة الأولى",
      "description": "وصف مفصل للوحدة",
      "order": 1,
      "estimatedMinutes": رقم المدة بالدقائق,
      "topics": ["موضوع 1", "موضوع 2", "موضوع 3"],
      "learningOutcomes": ["نتيجة تعليمية 1", "نتيجة تعليمية 2"]
    }
  ]
}`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      // تنظيف الاستجابة من أي نص إضافي
      const cleanedResponse = this.cleanJsonResponse(response);
      const curriculum = JSON.parse(cleanedResponse);

      // التحقق من صحة البيانات
      this.validateCurriculum(curriculum);

      console.log(`✅ تم إنشاء المنهج بنجاح مع ${curriculum.modules.length} وحدات`);
      return curriculum;

    } catch (error) {
      console.error('❌ خطأ في إنشاء المنهج:', error);
      throw new Error(`فشل في إنشاء المنهج: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * تحديث منهج موجود بإضافة وحدات جديدة أو تعديل الوحدات الحالية
   */
  async updateCurriculum(
    existingCurriculum: GeneratedCurriculum, 
    updateRequest: string
  ): Promise<GeneratedCurriculum> {
    try {
      console.log(`🔄 بدء تحديث المنهج: ${updateRequest}`);

      const systemPrompt = `أنت خبير في تطوير وتحديث المناهج التدريبية. 
      
مهمتك تحديث المنهج الموجود حسب الطلب المحدد مع الحفاظ على جودة وتماسك المحتوى.

قواعد التحديث:
1. احتفظ بالهيكل العام والجودة
2. تأكد من التسلسل المنطقي للوحدات
3. حدث الأرقام والترتيب حسب الحاجة
4. احتفظ بالمعلومات الأساسية للدورة`;

      const userPrompt = `المنهج الحالي:
${JSON.stringify(existingCurriculum, null, 2)}

طلب التحديث:
${updateRequest}

قم بإرجاع المنهج المحدث بنفس هيكل JSON.`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      const cleanedResponse = this.cleanJsonResponse(response);
      const updatedCurriculum = JSON.parse(cleanedResponse);
      this.validateCurriculum(updatedCurriculum);

      console.log(`✅ تم تحديث المنهج بنجاح`);
      return updatedCurriculum;

    } catch (error) {
      console.error('❌ خطأ في تحديث المنهج:', error);
      throw new Error(`فشل في تحديث المنهج: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * إنشاء ملخص سريع للمنهج
   */
  generateSummary(curriculum: GeneratedCurriculum): string {
    const summary = [
      `📚 **${curriculum.courseTitle}**`,
      `🎯 **الوصف:** ${curriculum.description}`,
      `⏱️ **المدة:** ${curriculum.estimatedHours} ساعة`,
      `📊 **المستوى:** ${curriculum.difficultyLevel}`,
      `👥 **الفئة المستهدفة:** ${curriculum.targetAudience}`,
      '',
      '📋 **الوحدات التدريبية:**'
    ];

    curriculum.modules.forEach((module, index) => {
      summary.push(`${index + 1}. **${module.title}** (${module.estimatedMinutes} دقيقة)`);
      summary.push(`   - ${module.topics.join(' • ')}`);
    });

    return summary.join('\n');
  }

  /**
   * تنظيف استجابة JSON من النصوص الإضافية
   */
  private cleanJsonResponse(response: string): string {
    // إزالة النصوص قبل وبعد JSON
    const jsonStart = response.indexOf('{');
    const jsonEnd = response.lastIndexOf('}') + 1;
    
    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error('لم يتم العثور على JSON صحيح في الاستجابة');
    }
    
    return response.slice(jsonStart, jsonEnd);
  }

  /**
   * التحقق من صحة بيانات المنهج
   */
  private validateCurriculum(curriculum: any): void {
    if (!curriculum.courseTitle || typeof curriculum.courseTitle !== 'string') {
      throw new Error('عنوان الدورة مطلوب ويجب أن يكون نص');
    }

    if (!curriculum.description || typeof curriculum.description !== 'string') {
      throw new Error('وصف الدورة مطلوب ويجب أن يكون نص');
    }

    if (!Array.isArray(curriculum.objectives) || curriculum.objectives.length === 0) {
      throw new Error('أهداف الدورة مطلوبة ويجب أن تكون مصفوفة غير فارغة');
    }

    if (!Array.isArray(curriculum.modules) || curriculum.modules.length === 0) {
      throw new Error('وحدات الدورة مطلوبة ويجب أن تكون مصفوفة غير فارغة');
    }

    // التحقق من كل وحدة
    curriculum.modules.forEach((module: any, index: number) => {
      if (!module.title || typeof module.title !== 'string') {
        throw new Error(`عنوان الوحدة ${index + 1} مطلوب`);
      }

      if (!Array.isArray(module.topics) || module.topics.length === 0) {
        throw new Error(`مواضيع الوحدة ${index + 1} مطلوبة`);
      }

      if (typeof module.estimatedMinutes !== 'number' || module.estimatedMinutes <= 0) {
        throw new Error(`مدة الوحدة ${index + 1} يجب أن تكون رقم أكبر من الصفر`);
      }
    });
  }
}

// إنشاء instance افتراضي للاستخدام السريع
export const curriculumAgent = new CurriculumAgent();