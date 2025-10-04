// Interaction Agent - وكيل التفاعل والدعم الذكي
// يوفر دعماً تفاعلياً للطلاب والمدربين عبر المنصة والبوتات الخارجية

import { OllamaClient } from '../lib/ollama';

export interface InteractionContext {
  userId: string;
  courseId?: string;
  moduleId?: string;
  userRole: 'student' | 'instructor' | 'admin';
  courseName?: string;
  moduleName?: string;
  userProgress?: number;
  lastActivity?: string;
  preferredLanguage?: 'ar' | 'en';
}

export interface ChatMessage {
  id: string;
  userId: string;
  message: string;
  timestamp: Date;
  type: 'user' | 'bot';
  context?: InteractionContext;
  rating?: number; // تقييم الرد من 1-5
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizResult {
  score: number;
  totalQuestions: number;
  passedQuestions: number;
  failedQuestions: number;
  timeSpent: number;
  feedback: string;
  suggestions: string[];
}

export interface DiscussionPrompt {
  topic: string;
  question: string;
  context: string;
  suggestedResponses?: string[];
  followUpQuestions?: string[];
}

export class InteractionAgent {
  private ollamaClient: OllamaClient;
  private conversationHistory: Map<string, ChatMessage[]> = new Map();

  constructor(ollamaClient?: OllamaClient) {
    this.ollamaClient = ollamaClient || new OllamaClient({
      baseUrl: 'http://localhost:11434',
      model: 'llama3.2:3b',
      temperature: 0.8,
      maxTokens: 1500
    });
  }

  /**
   * الرد على أسئلة الطلاب بناءً على محتوى الدورة
   */
  async answerStudentQuestion(
    userMessage: string,
    context: InteractionContext,
    courseContent?: string
  ): Promise<string> {
    try {
      console.log(`🤖 الإجابة على سؤال الطالب: ${context.userId}`);

      const systemPrompt = this.buildSystemPrompt('question_answering', context);
      
      const conversationHistory = this.getConversationHistory(context.userId);
      const recentHistory = conversationHistory.slice(-5); // آخر 5 رسائل

      const contextualPrompt = `
السؤال الجديد: ${userMessage}

${courseContent ? `محتوى الدورة ذات الصلة:\n${courseContent}\n` : ''}

${context.courseName ? `الدورة الحالية: ${context.courseName}` : ''}
${context.moduleName ? `الوحدة الحالية: ${context.moduleName}` : ''}
${context.userProgress ? `تقدم الطالب: ${context.userProgress}%` : ''}

${recentHistory.length > 0 ? `المحادثات السابقة:\n${recentHistory.map(msg => `${msg.type === 'user' ? 'الطالب' : 'المساعد'}: ${msg.message}`).join('\n')}\n` : ''}

قدم إجابة مفيدة وشاملة ومشجعة للطالب.`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: contextualPrompt }
      ]);

      // حفظ المحادثة
      this.saveMessage(context.userId, userMessage, 'user', context);
      this.saveMessage(context.userId, response, 'bot', context);

      return response;

    } catch (error) {
      console.error('❌ خطأ في الإجابة على السؤال:', error);
      return 'أعتذر، واجهت مشكلة في الإجابة على سؤالك. يرجى المحاولة مرة أخرى أو التواصل مع المدرب.';
    }
  }

  /**
   * إنشاء أسئلة نقاش تفاعلية حول موضوع الدرس
   */
  async generateDiscussionPrompt(
    moduleTopic: string,
    context: InteractionContext
  ): Promise<DiscussionPrompt> {
    try {
      console.log(`💬 إنشاء موضوع نقاش للوحدة: ${moduleTopic}`);

      const systemPrompt = `أنت خبير في تسهيل النقاشات التعليمية والتفاعل الطلابي.

مهمتك إنشاء موضوع نقاش تفاعلي ومحفز للتفكير حول الموضوع المطلوب.

المطلوب:
1. سؤال رئيسي مثير للاهتمام ومحفز للتفكير
2. سياق توضيحي للموضوع
3. أسئلة فرعية للمتابعة
4. اقتراحات لتوجيه النقاش

اجعل النقاش عملياً وقابلاً للتطبيق وممتعاً.`;

      const userPrompt = `قم بإنشاء موضوع نقاش تفاعلي حول: "${moduleTopic}"

${context.courseName ? `في إطار دورة: ${context.courseName}` : ''}
${context.userRole === 'student' ? 'الهدف: تشجيع الطلاب على المشاركة والتفكير النقدي' : 'الهدف: تسهيل النقاش وإثراء التعلم'}

الرد بصيغة JSON:
{
  "topic": "عنوان موضوع النقاش",
  "question": "السؤال الرئيسي المحفز",
  "context": "السياق والخلفية التوضيحية",
  "suggestedResponses": ["إجابة محتملة 1", "إجابة محتملة 2", "إجابة محتملة 3"],
  "followUpQuestions": ["سؤال متابعة 1", "سؤال متابعة 2"]
}`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      const cleanedResponse = this.cleanJsonResponse(response);
      return JSON.parse(cleanedResponse);

    } catch (error) {
      console.error('❌ خطأ في إنشاء موضوع النقاش:', error);
      
      // إنشاء موضوع نقاش بسيط في حالة الخطأ
      return {
        topic: `مناقشة حول ${moduleTopic}`,
        question: `ما رأيكم في تطبيق ما تعلمتموه عن ${moduleTopic} في الحياة العملية؟`,
        context: `دعونا نناقش الجوانب العملية والتطبيقية لموضوع ${moduleTopic}`,
        suggestedResponses: ['شاركوا تجاربكم الشخصية', 'اقترحوا أمثلة من واقعكم', 'ناقشوا التحديات المحتملة'],
        followUpQuestions: ['كيف يمكن تحسين هذا التطبيق؟', 'ما التحديات التي قد تواجهونها؟']
      };
    }
  }

  /**
   * إنشاء اختبار سريع للوحدة
   */
  async generateQuickQuiz(
    moduleContent: string,
    context: InteractionContext,
    questionCount: number = 5
  ): Promise<QuizQuestion[]> {
    try {
      console.log(`📝 إنشاء اختبار سريع مع ${questionCount} أسئلة`);

      const systemPrompt = `أنت خبير في تصميم الاختبارات التعليمية والتقييم.

مهمتك إنشاء اختبار سريع وفعال لقياس فهم الطلاب للمحتوى.

قواعد الاختبار:
1. أسئلة واضحة ومباشرة
2. خيارات متعددة منطقية ومختلفة
3. توزيع متوازن للصعوبة
4. تفسيرات واضحة للإجابات الصحيحة
5. تغطية النقاط الرئيسية للمحتوى`;

      const userPrompt = `قم بإنشاء اختبار سريع مكون من ${questionCount} أسئلة اختيار من متعدد بناءً على المحتوى التالي:

${moduleContent}

${context.courseName ? `الدورة: ${context.courseName}` : ''}
${context.moduleName ? `الوحدة: ${context.moduleName}` : ''}

الرد بصيغة JSON مع مصفوفة من الأسئلة:
[
  {
    "id": "q1",
    "question": "نص السؤال",
    "options": ["خيار 1", "خيار 2", "خيار 3", "خيار 4"],
    "correctAnswer": 0,
    "explanation": "تفسير الإجابة الصحيحة",
    "difficulty": "easy"
  }
]`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      const cleanedResponse = this.cleanJsonResponse(response);
      return JSON.parse(cleanedResponse);

    } catch (error) {
      console.error('❌ خطأ في إنشاء الاختبار:', error);
      throw new Error(`فشل في إنشاء الاختبار: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * تقييم إجابات الطالب وتقديم التغذية الراجعة
   */
  async evaluateQuizAnswers(
    questions: QuizQuestion[],
    userAnswers: number[],
    context: InteractionContext
  ): Promise<QuizResult> {
    try {
      let correctCount = 0;
      const detailedFeedback: string[] = [];

      questions.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const isCorrect = userAnswer === question.correctAnswer;
        
        if (isCorrect) {
          correctCount++;
          detailedFeedback.push(`✅ السؤال ${index + 1}: إجابة صحيحة!`);
        } else {
          detailedFeedback.push(`❌ السؤال ${index + 1}: الإجابة الصحيحة هي "${question.options[question.correctAnswer]}". ${question.explanation}`);
        }
      });

      const score = Math.round((correctCount / questions.length) * 100);
      const passed = score >= 70;

      // إنشاء تغذية راجعة شخصية
      const personalizedFeedback = await this.generatePersonalizedFeedback(
        score,
        correctCount,
        questions.length,
        context
      );

      const result: QuizResult = {
        score,
        totalQuestions: questions.length,
        passedQuestions: correctCount,
        failedQuestions: questions.length - correctCount,
        timeSpent: 0, // سيتم حسابها من الواجهة الأمامية
        feedback: personalizedFeedback,
        suggestions: await this.generateStudyTips(score, context)
      };

      return result;

    } catch (error) {
      console.error('❌ خطأ في تقييم الاختبار:', error);
      throw new Error(`فشل في تقييم الاختبار: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * إنشاء تغذية راجعة شخصية للطالب
   */
  private async generatePersonalizedFeedback(
    score: number,
    correctAnswers: number,
    totalQuestions: number,
    context: InteractionContext
  ): Promise<string> {
    const systemPrompt = `أنت مدرب تعليمي داعم ومحفز. مهمتك تقديم تغذية راجعة شخصية ومحفزة للطالب.

اجعل التغذية:
1. إيجابية ومحفزة
2. واقعية وصادقة  
3. تحتوي على نصائح عملية
4. مخصصة لمستوى الطالب
5. تشجع على التحسن المستمر`;

    const userPrompt = `قم بإنشاء تغذية راجعة شخصية للطالب:

النتيجة: ${score}% (${correctAnswers}/${totalQuestions})
${context.courseName ? `الدورة: ${context.courseName}` : ''}
${context.moduleName ? `الوحدة: ${context.moduleName}` : ''}
${context.userProgress ? `التقدم العام: ${context.userProgress}%` : ''}

اجعل التغذية في 2-3 جمل محفزة وبناءة.`;

    try {
      return await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);
    } catch (error) {
      // تغذية راجعة افتراضية في حالة الخطأ
      if (score >= 90) return 'ممتاز! أداء رائع يظهر فهماً عميقاً للمادة. استمر على هذا المستوى المتميز!';
      if (score >= 70) return 'جيد جداً! لديك فهم جيد للمحتوى. مع قليل من المراجعة ستكون في القمة!';
      return 'لا تيأس! التعلم عملية تدريجية. راجع المادة مرة أخرى وستتحسن بالتأكيد.';
    }
  }

  /**
   * إنشاء نصائح دراسية مخصصة
   */
  private async generateStudyTips(
    score: number,
    context: InteractionContext
  ): Promise<string[]> {
    const tips: string[] = [];

    if (score < 60) {
      tips.push('راجع محتوى الوحدة مرة أخرى بتركيز');
      tips.push('اكتب ملاحظات مهمة أثناء المراجعة');
      tips.push('لا تتردد في طلب المساعدة من المدرب');
      tips.push('خصص وقتاً إضافياً للمواضيع الصعبة');
    } else if (score < 80) {
      tips.push('راجع الأجزاء التي أخطأت فيها');
      tips.push('اربط المعلومات بأمثلة عملية');
      tips.push('ناقش المحتوى مع زملائك');
    } else {
      tips.push('ممتاز! ساعد زملاءك في فهم المادة');
      tips.push('طبق ما تعلمته في مشاريع عملية');
      tips.push('استعد للوحدة التالية');
    }

    return tips;
  }

  /**
   * إدارة المحادثات وحفظ التاريخ
   */
  private saveMessage(
    userId: string,
    message: string,
    type: 'user' | 'bot',
    context?: InteractionContext
  ): void {
    if (!this.conversationHistory.has(userId)) {
      this.conversationHistory.set(userId, []);
    }

    const history = this.conversationHistory.get(userId)!;
    const chatMessage: ChatMessage = {
      id: Date.now().toString(),
      userId,
      message,
      timestamp: new Date(),
      type,
      context
    };

    history.push(chatMessage);

    // الحفاظ على آخر 50 رسالة فقط لتوفير الذاكرة
    if (history.length > 50) {
      history.splice(0, history.length - 50);
    }
  }

  /**
   * الحصول على تاريخ المحادثة
   */
  private getConversationHistory(userId: string): ChatMessage[] {
    return this.conversationHistory.get(userId) || [];
  }

  /**
   * بناء النص التوجيهي للنظام حسب نوع التفاعل
   */
  private buildSystemPrompt(interactionType: string, context: InteractionContext): string {
    const basePrompt = `أنت مساعد ذكي متخصص في التعليم والتدريب. تتحدث باللغة العربية بطريقة ودية ومهنية.

صفاتك:
- صبور ومتفهم
- محفز ومشجع
- دقيق في المعلومات
- يقدم أمثلة عملية
- يتكيف مع مستوى المتعلم

السياق الحالي:
- دور المستخدم: ${context.userRole === 'student' ? 'طالب' : context.userRole === 'instructor' ? 'مدرب' : 'مدير'}
${context.courseName ? `- الدورة: ${context.courseName}` : ''}
${context.moduleName ? `- الوحدة: ${context.moduleName}` : ''}
${context.userProgress ? `- التقدم: ${context.userProgress}%` : ''}`;

    const specificPrompts = {
      question_answering: `
مهمتك الإجابة على أسئلة الطلاب بطريقة شاملة ومفيدة:
- قدم إجابات واضحة ومباشرة
- استخدم أمثلة توضيحية
- اربط الإجابة بالمحتوى التعليمي
- شجع الطالب على الاستمرار في التعلم`,

      discussion: `
مهمتك تسهيل النقاش التعليمي:
- اطرح أسئلة محفزة للتفكير
- شجع المشاركة والتفاعل
- وجه النقاش نحو الأهداف التعليمية
- قدم تلخيصاً مفيداً للنقاط الرئيسية`,

      assessment: `
مهمتك تقييم أداء الطلاب:
- قدم تغذية راجعة بناءة
- اقترح طرق التحسين
- احتفل بالإنجازات
- ساعد في تحديد نقاط القوة والضعف`
    };

    return basePrompt + '\n\n' + (specificPrompts[interactionType as keyof typeof specificPrompts] || '');
  }

  /**
   * تنظيف استجابة JSON
   */
  private cleanJsonResponse(response: string): string {
    const jsonStart = response.indexOf('{') !== -1 ? response.indexOf('{') : response.indexOf('[');
    const jsonEnd = response.lastIndexOf('}') !== -1 ? response.lastIndexOf('}') + 1 : response.lastIndexOf(']') + 1;
    
    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error('لم يتم العثور على JSON صحيح في الاستجابة');
    }
    
    return response.slice(jsonStart, jsonEnd);
  }

  /**
   * إحصائيات التفاعل للمستخدم
   */
  getUserInteractionStats(userId: string): {
    totalMessages: number;
    questionsAsked: number;
    averageRating: number;
    lastActivity: Date | null;
  } {
    const history = this.getConversationHistory(userId);
    const userMessages = history.filter(msg => msg.type === 'user');
    const ratingsSum = history
      .filter(msg => msg.rating)
      .reduce((sum, msg) => sum + (msg.rating || 0), 0);
    const ratingsCount = history.filter(msg => msg.rating).length;

    return {
      totalMessages: userMessages.length,
      questionsAsked: userMessages.length,
      averageRating: ratingsCount > 0 ? ratingsSum / ratingsCount : 0,
      lastActivity: history.length > 0 ? history[history.length - 1].timestamp : null
    };
  }
}

// إنشاء instance افتراضي للاستخدام السريع
export const interactionAgent = new InteractionAgent();