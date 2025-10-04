// Ollama Integration Library for AI Tutor Suite
// Provides connection to local Ollama models

export interface OllamaConfig {
  baseUrl: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OllamaResponse {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
}

export class OllamaClient {
  private config: OllamaConfig;

  constructor(config: OllamaConfig) {
    this.config = {
      temperature: 0.7,
      maxTokens: 2000,
      ...config
    };
  }

  async generateResponse(
    messages: OllamaMessage[],
    options?: Partial<OllamaConfig>
  ): Promise<string> {
    try {
      const requestConfig = { ...this.config, ...options };
      
      const response = await fetch(`${requestConfig.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: requestConfig.model,
          messages: messages,
          stream: false,
          options: {
            temperature: requestConfig.temperature,
            num_predict: requestConfig.maxTokens,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
      }

      const data: OllamaResponse = await response.json();
      return data.message.content;
    } catch (error) {
      console.error('خطأ في الاتصال بـ Ollama:', error);
      throw new Error(`فشل في الاتصال بخدمة Ollama: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  async generateCurriculum(courseTitle: string): Promise<any> {
    const systemPrompt = `أنت خبير في تصميم المناهج التدريبية. مهمتك إنشاء منهج تدريبي شامل ومنظم.

المطلوب منك:
1. تحليل عنوان الدورة
2. تحديد الأهداف التعليمية
3. تقسيم المحتوى إلى وحدات منطقية
4. تحديد المدة الزمنية المناسبة لكل وحدة
5. ترتيب الوحدات بتسلسل منطقي

يجب أن يكون الرد بصيغة JSON باللغة العربية مع الهيكل التالي:
{
  "courseTitle": "عنوان الدورة",
  "description": "وصف شامل للدورة",
  "objectives": ["هدف 1", "هدف 2", "هدف 3"],
  "targetAudience": "الفئة المستهدفة",
  "prerequisites": ["متطلب 1", "متطلب 2"],
  "estimatedHours": 20,
  "difficultyLevel": "مبتدئ/متوسط/متقدم",
  "modules": [
    {
      "title": "عنوان الوحدة",
      "description": "وصف الوحدة",
      "order": 1,
      "estimatedMinutes": 60,
      "topics": ["موضوع 1", "موضوع 2", "موضوع 3"],
      "learningOutcomes": ["نتيجة تعليمية 1", "نتيجة تعليمية 2"]
    }
  ]
}`;

    const messages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `قم بإنشاء منهج تدريبي شامل للدورة التالية: "${courseTitle}"` }
    ];

    const response = await this.generateResponse(messages, { temperature: 0.5 });
    
    try {
      return JSON.parse(response);
    } catch (error) {
      console.error('خطأ في تحليل استجابة المنهج:', error);
      throw new Error('فشل في تحليل استجابة إنشاء المنهج');
    }
  }

  async generateSlides(moduleTitle: string, topics: string[]): Promise<any> {
    const systemPrompt = `أنت خبير في تصميم العروض التقديمية التعليمية. مهمتك إنشاء شرائح احترافية للوحدة التدريبية.

المطلوب منك:
1. إنشاء شرائح شاملة ومنظمة
2. توزيع المحتوى بشكل منطقي
3. إضافة ملاحظات للمحاضر
4. اقتراح عناصر بصرية مناسبة

يجب أن يكون الرد بصيغة JSON باللغة العربية:
{
  "moduleTitle": "عنوان الوحدة",
  "slides": [
    {
      "slideNumber": 1,
      "title": "عنوان الشريحة",
      "content": "المحتوى الرئيسي للشريحة",
      "bulletPoints": ["نقطة 1", "نقطة 2", "نقطة 3"],
      "speakerNotes": "ملاحظات المحاضر والنصائح للعرض",
      "visualSuggestions": "اقتراحات للعناصر البصرية والرسوم البيانية"
    }
  ]
}`;

    const messages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `قم بإنشاء شرائح تقديمية للوحدة: "${moduleTitle}" والتي تغطي المواضيع التالية: ${topics.join('، ')}` }
    ];

    const response = await this.generateResponse(messages, { temperature: 0.5 });
    
    try {
      return JSON.parse(response);
    } catch (error) {
      console.error('خطأ في تحليل استجابة الشرائح:', error);
      throw new Error('فشل في تحليل استجابة إنشاء الشرائح');
    }
  }

  async generateQuiz(moduleTitle: string, content: string): Promise<any> {
    const systemPrompt = `أنت خبير في تصميم الاختبارات التعليمية. مهمتك إنشاء اختبار شامل لقياس فهم الطلاب.

المطلوب منك:
1. إنشاء أسئلة متنوعة (اختيار من متعدد، صحيح/خطأ، إكمال)
2. التأكد من أن الأسئلة تغطي جميع النقاط الرئيسية
3. تحديد الإجابات الصحيحة
4. إضافة تفسيرات للإجابات

يجب أن يكون الرد بصيغة JSON باللغة العربية:
{
  "title": "اختبار الوحدة",
  "timeLimit": 15,
  "passingScore": 70,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "نص السؤال",
      "options": ["خيار 1", "خيار 2", "خيار 3", "خيار 4"],
      "correctAnswer": 0,
      "explanation": "تفسير الإجابة الصحيحة"
    }
  ]
}`;

    const messages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `قم بإنشاء اختبار للوحدة: "${moduleTitle}" بناءً على المحتوى التالي:\n${content}` }
    ];

    const response = await this.generateResponse(messages, { temperature: 0.6 });
    
    try {
      return JSON.parse(response);
    } catch (error) {
      console.error('خطأ في تحليل استجابة الاختبار:', error);
      throw new Error('فشل في تحليل استجابة إنشاء الاختبار');
    }
  }

  async generateInteractiveResponse(
    userMessage: string, 
    context: { courseTitle?: string; moduleTitle?: string; userRole?: string }
  ): Promise<string> {
    const systemPrompt = `أنت مساعد ذكي متخصص في التعليم والتدريب. مهمتك مساعدة الطلاب والمدربين في رحلتهم التعليمية.

خصائصك:
- تجيب باللغة العربية بطريقة ودية ومفيدة
- تشجع على التعلم والاستكشاف
- تقدم أمثلة عملية وواضحة
- تطرح أسئلة محفزة للتفكير
- تتكيف مع مستوى المتعلم

السياق الحالي:
${context.courseTitle ? `الدورة: ${context.courseTitle}` : ''}
${context.moduleTitle ? `الوحدة: ${context.moduleTitle}` : ''}
${context.userRole ? `دور المستخدم: ${context.userRole}` : ''}`;

    const messages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ];

    return await this.generateResponse(messages, { temperature: 0.8 });
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/version`, {
        method: 'GET',
        timeout: 5000
      });
      return response.ok;
    } catch (error) {
      console.error('فشل في فحص صحة اتصال Ollama:', error);
      return false;
    }
  }
}

// Default Ollama client instance
export const defaultOllamaClient = new OllamaClient({
  baseUrl: 'http://localhost:11434',
  model: 'llama3.2:3b'
});