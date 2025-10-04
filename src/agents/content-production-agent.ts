// Content Production Agent - مولد المحتوى المرئي والصوتي
// يقوم بتحويل الشرائح والنصوص إلى فيديوهات تدريبية احترافية

import { OllamaClient } from '../lib/ollama';
import { PresentationData, Slide } from './presentation-agent';

export interface TTSConfig {
  voice: 'male' | 'female';
  language: 'ar' | 'en';
  speed: number; // 0.5 to 2.0
  pitch: number; // 0.5 to 2.0
}

export interface VideoConfig {
  resolution: '720p' | '1080p' | '4k';
  fps: 24 | 30 | 60;
  format: 'mp4' | 'webm';
  quality: 'low' | 'medium' | 'high';
}

export interface AudioTrack {
  slideNumber: number;
  text: string;
  audioUrl?: string;
  duration: number;
  timestamp: number;
}

export interface VideoSegment {
  slideNumber: number;
  slideImageUrl?: string;
  audioTrack: AudioTrack;
  duration: number;
  transitions: {
    fadeIn: number;
    fadeOut: number;
  };
}

export interface ProducedVideo {
  title: string;
  description: string;
  totalDuration: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  segments: VideoSegment[];
  subtitles?: string[];
  createdAt: Date;
}

export class ContentProductionAgent {
  private ollamaClient: OllamaClient;

  constructor(ollamaClient?: OllamaClient) {
    this.ollamaClient = ollamaClient || new OllamaClient({
      baseUrl: 'http://localhost:11434',
      model: 'llama3.2:3b',
      temperature: 0.7,
      maxTokens: 2000
    });
  }

  /**
   * تحويل العرض التقديمي إلى فيديو تدريبي كامل
   */
  async produceVideoFromPresentation(
    presentation: PresentationData,
    ttsConfig: TTSConfig = { voice: 'female', language: 'ar', speed: 1.0, pitch: 1.0 },
    videoConfig: VideoConfig = { resolution: '1080p', fps: 30, format: 'mp4', quality: 'high' }
  ): Promise<ProducedVideo> {
    try {
      console.log(`🎬 بدء إنتاج الفيديو للوحدة: ${presentation.moduleTitle}`);

      // إنشاء النصوص المحسنة للـ TTS
      const audioTracks = await this.generateAudioTracks(presentation, ttsConfig);
      
      // إنشاء مقاطع الفيديو
      const videoSegments = await this.createVideoSegments(presentation.slides, audioTracks);
      
      // حساب المدة الإجمالية
      const totalDuration = videoSegments.reduce((sum, segment) => sum + segment.duration, 0);
      
      // إنشاء الفيديو النهائي (محاكاة - في البيئة الحقيقية ستستخدم APIs خارجية)
      const producedVideo: ProducedVideo = {
        title: presentation.moduleTitle,
        description: `فيديو تدريبي للوحدة: ${presentation.moduleTitle}`,
        totalDuration,
        segments: videoSegments,
        createdAt: new Date()
      };

      console.log(`✅ تم إنتاج الفيديو بنجاح - المدة: ${Math.round(totalDuration / 60)} دقيقة`);
      return producedVideo;

    } catch (error) {
      console.error('❌ خطأ في إنتاج الفيديو:', error);
      throw new Error(`فشل في إنتاج الفيديو: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * إنشاء مسارات صوتية محسنة للعرض التقديمي
   */
  async generateAudioTracks(
    presentation: PresentationData,
    ttsConfig: TTSConfig
  ): Promise<AudioTrack[]> {
    const audioTracks: AudioTrack[] = [];
    let currentTimestamp = 0;

    for (const slide of presentation.slides) {
      console.log(`🎙️ إنشاء المسار الصوتي للشريحة ${slide.slideNumber}`);
      
      // تحسين النص للقراءة الصوتية
      const enhancedText = await this.enhanceTextForTTS(slide);
      
      // حساب مدة الكلام المقدرة (معدل القراءة العربية: 180 كلمة/دقيقة)
      const wordCount = enhancedText.split(/\s+/).length;
      const estimatedDuration = (wordCount / 180) * 60; // بالثواني
      
      const audioTrack: AudioTrack = {
        slideNumber: slide.slideNumber,
        text: enhancedText,
        duration: estimatedDuration,
        timestamp: currentTimestamp
      };

      // في البيئة الحقيقية، هنا سيتم استدعاء خدمة TTS
      // audioTrack.audioUrl = await this.generateTTSAudio(enhancedText, ttsConfig);

      audioTracks.push(audioTrack);
      currentTimestamp += estimatedDuration;
    }

    return audioTracks;
  }

  /**
   * تحسين النص ليكون أكثر ملاءمة للقراءة الصوتية
   */
  async enhanceTextForTTS(slide: Slide): Promise<string> {
    try {
      const systemPrompt = `أنت خبير في تحسين النصوص للقراءة الصوتية (Text-to-Speech).

مهمتك تحويل محتوى الشريحة إلى نص مناسب للقراءة الصوتية مع مراعاة:

1. استخدام لغة طبيعية ومتدفقة
2. إضافة كلمات ربط مناسبة
3. توضيح علامات الترقيم للتوقفات المناسبة
4. تجنب الاختصارات والرموز
5. إضافة تعليقات توضيحية عند الحاجة
6. جعل النص أكثر تفاعلية وجاذبية للمستمع
7. إضافة انتقالات طبيعية بين الأفكار

اجعل النص يبدو وكأنه محاضر متخصص يتحدث مباشرة مع الطلاب.`;

      const userPrompt = `قم بتحسين المحتوى التالي ليكون مناسباً للقراءة الصوتية:

**عنوان الشريحة:** ${slide.title}

**المحتوى الحالي:**
${slide.content}

**النقاط الرئيسية:**
${slide.bulletPoints.join('\n')}

**ملاحظات المحاضر:**
${slide.speakerNotes}

المطلوب: نص محسن وطبيعي للقراءة الصوتية (200-400 كلمة)`;

      const response = await this.ollamaClient.generateResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]);

      return response.trim();

    } catch (error) {
      console.error('خطأ في تحسين النص للـ TTS:', error);
      // في حالة الخطأ، استخدم النص الأساسي
      return `${slide.content}\n\nالنقاط المهمة:\n${slide.bulletPoints.join('\n')}`;
    }
  }

  /**
   * إنشاء مقاطع الفيديو للشرائح
   */
  async createVideoSegments(
    slides: Slide[],
    audioTracks: AudioTrack[]
  ): Promise<VideoSegment[]> {
    const segments: VideoSegment[] = [];

    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      const audioTrack = audioTracks[i];

      const segment: VideoSegment = {
        slideNumber: slide.slideNumber,
        audioTrack,
        duration: audioTrack.duration,
        transitions: {
          fadeIn: i === 0 ? 1.0 : 0.5, // الشريحة الأولى تحتاج fade in أطول
          fadeOut: i === slides.length - 1 ? 2.0 : 0.5 // الشريحة الأخيرة تحتاج fade out أطول
        }
      };

      // في البيئة الحقيقية، هنا سيتم إنشاء صورة للشريحة
      // segment.slideImageUrl = await this.generateSlideImage(slide);

      segments.push(segment);
    }

    return segments;
  }

  /**
   * إنشاء صور للشرائح (محاكاة - في البيئة الحقيقية ستستخدم APIs للتصميم)
   */
  async generateSlideImage(slide: Slide): Promise<string> {
    // في البيئة الحقيقية، يمكن استخدام:
    // - Canvas API
    // - Puppeteer لتحويل HTML إلى صورة
    // - APIs خارجية للتصميم مثل Canva API
    
    console.log(`🖼️ إنشاء صورة للشريحة: ${slide.title}`);
    
    // محاكاة عملية إنشاء الصورة
    return `slide-${slide.slideNumber}-image.png`;
  }

  /**
   * إنشاء ملف ترجمات للفيديو
   */
  generateSubtitles(audioTracks: AudioTrack[]): string[] {
    const subtitles: string[] = [];
    
    audioTracks.forEach((track, index) => {
      const startTime = this.formatTime(track.timestamp);
      const endTime = this.formatTime(track.timestamp + track.duration);
      
      subtitles.push(`${index + 1}`);
      subtitles.push(`${startTime} --> ${endTime}`);
      subtitles.push(track.text);
      subtitles.push(''); // سطر فارغ بين الترجمات
    });
    
    return subtitles;
  }

  /**
   * تنسيق الوقت لملف الترجمات (SRT format)
   */
  private formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const milliseconds = Math.floor((seconds % 1) * 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
  }

  /**
   * إنشاء معاينة للفيديو المنتج
   */
  generateVideoPreview(producedVideo: ProducedVideo): string {
    const preview = [
      `🎬 **${producedVideo.title}**`,
      `📝 ${producedVideo.description}`,
      `⏱️ إجمالي المدة: ${Math.round(producedVideo.totalDuration / 60)} دقيقة و ${Math.round(producedVideo.totalDuration % 60)} ثانية`,
      `📊 عدد المقاطع: ${producedVideo.segments.length}`,
      `📅 تاريخ الإنشاء: ${producedVideo.createdAt.toLocaleDateString('ar')}`,
      '',
      '📋 **محتويات الفيديو:**'
    ];

    producedVideo.segments.forEach((segment, index) => {
      const startTime = Math.round(segment.audioTrack.timestamp);
      const duration = Math.round(segment.duration);
      preview.push(`${index + 1}. الشريحة ${segment.slideNumber} - ${Math.floor(startTime / 60)}:${(startTime % 60).toString().padStart(2, '0')} (${duration}ث)`);
    });

    if (producedVideo.videoUrl) {
      preview.push('');
      preview.push(`🔗 **رابط الفيديو:** ${producedVideo.videoUrl}`);
    }

    if (producedVideo.thumbnailUrl) {
      preview.push(`🖼️ **الصورة المصغرة:** ${producedVideo.thumbnailUrl}`);
    }

    return preview.join('\n');
  }

  /**
   * تصدير بيانات الإنتاج إلى ملف JSON
   */
  exportProductionData(producedVideo: ProducedVideo): string {
    return JSON.stringify({
      metadata: {
        title: producedVideo.title,
        description: producedVideo.description,
        totalDuration: producedVideo.totalDuration,
        createdAt: producedVideo.createdAt,
        segmentCount: producedVideo.segments.length
      },
      segments: producedVideo.segments.map(segment => ({
        slideNumber: segment.slideNumber,
        duration: segment.duration,
        audioText: segment.audioTrack.text,
        timestamp: segment.audioTrack.timestamp,
        transitions: segment.transitions
      })),
      subtitles: producedVideo.subtitles
    }, null, 2);
  }

  /**
   * إنشاء ملف batch script لإنتاج الفيديو باستخدام FFmpeg
   */
  generateFFmpegScript(producedVideo: ProducedVideo): string {
    const commands: string[] = [
      '#!/bin/bash',
      '# AI Tutor Suite - Video Production Script',
      '# يتطلب تثبيت FFmpeg',
      '',
      `echo "بدء إنتاج الفيديو: ${producedVideo.title}"`,
      ''
    ];

    // إضافة أوامر FFmpeg لكل مقطع
    producedVideo.segments.forEach((segment, index) => {
      commands.push(`# الشريحة ${segment.slideNumber}`);
      commands.push(`ffmpeg -loop 1 -i "slide-${segment.slideNumber}.png" -i "audio-${segment.slideNumber}.wav" \\`);
      commands.push(`  -c:v libx264 -t ${segment.duration} -pix_fmt yuv420p \\`);
      commands.push(`  -c:a aac -b:a 192k -ar 44100 \\`);
      commands.push(`  "segment-${index + 1}.mp4"`);
      commands.push('');
    });

    // دمج جميع المقاطع
    const inputList = producedVideo.segments.map((_, index) => `file 'segment-${index + 1}.mp4'`).join('\n');
    commands.push('# إنشاء قائمة المقاطع');
    commands.push(`echo "${inputList}" > segments.txt`);
    commands.push('');
    commands.push('# دمج المقاطع');
    commands.push(`ffmpeg -f concat -safe 0 -i segments.txt -c copy "${producedVideo.title.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_')}.mp4"`);
    commands.push('');
    commands.push('echo "تم إنتاج الفيديو بنجاح!"');

    return commands.join('\n');
  }
}

// إنشاء instance افتراضي للاستخدام السريع
export const contentProductionAgent = new ContentProductionAgent();