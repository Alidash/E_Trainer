-- AI Tutor Suite Seed Data
-- Test data for development and testing

-- Insert test AI models for Ollama integration
INSERT OR IGNORE INTO ai_models (name, model_type, model_path, endpoint_url, configuration, is_active) VALUES 
  ('llama3.2:3b', 'curriculum', 'llama3.2:3b', 'http://localhost:11434', '{"temperature": 0.7, "max_tokens": 2000}', TRUE),
  ('llama3.2:3b', 'presentation', 'llama3.2:3b', 'http://localhost:11434', '{"temperature": 0.5, "max_tokens": 1500}', TRUE),
  ('llama3.2:3b', 'content', 'llama3.2:3b', 'http://localhost:11434', '{"temperature": 0.6, "max_tokens": 1000}', TRUE),
  ('llama3.2:3b', 'interaction', 'llama3.2:3b', 'http://localhost:11434', '{"temperature": 0.8, "max_tokens": 800}', TRUE);

-- Insert test users
INSERT OR IGNORE INTO users (email, name, password_hash, role, preferences) VALUES 
  ('admin@ai-tutor.com', 'مدير النظام', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewmVyvtzS8bDLxKy', 'admin', '{"language": "ar", "theme": "light"}'),
  ('instructor@ai-tutor.com', 'د. أحمد محمد', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewmVyvtzS8bDLxKy', 'instructor', '{"language": "ar", "theme": "light"}'),
  ('student1@ai-tutor.com', 'فاطمة علي', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewmVyvtzS8bDLxKy', 'student', '{"language": "ar", "theme": "light"}'),
  ('student2@ai-tutor.com', 'محمد حسن', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewmVyvtzS8bDLxKy', 'student', '{"language": "ar", "theme": "light"}');

-- Insert test courses
INSERT OR IGNORE INTO courses (title, description, instructor_id, curriculum, status, difficulty_level, estimated_hours, language, price) VALUES 
  ('مقدمة في تحليل البيانات باستخدام Python', 'دورة شاملة لتعلم أساسيات تحليل البيانات باستخدام لغة البرمجة Python ومكتباتها المتخصصة', 2, 
   '{"modules": [{"title": "مقدمة عن Python وتحليل البيانات", "topics": ["ما هو Python", "مكتبات تحليل البيانات", "بيئة العمل"]}, {"title": "مكتبة Pandas", "topics": ["قراءة البيانات", "تنظيف البيانات", "معالجة البيانات"]}, {"title": "التصور باستخدام Matplotlib", "topics": ["أنواع الرسوم البيانية", "تخصيص الرسوم", "حفظ الرسوم"]}]}', 
   'published', 'beginner', 20, 'ar', 99.99),
  ('أساسيات الذكاء الاصطناعي', 'دورة تمهيدية لفهم مفاهيم الذكاء الاصطناعي وتطبيقاته العملية', 2, 
   '{"modules": [{"title": "مقدمة في الذكاء الاصطناعي", "topics": ["تعريف الذكاء الاصطناعي", "تاريخ وتطور المجال", "التطبيقات الحديثة"]}, {"title": "تعلم الآلة الأساسي", "topics": ["أنواع التعلم", "الخوارزميات الأساسية", "تقييم النماذج"]}, {"title": "الشبكات العصبية", "topics": ["مفهوم الشبكة العصبية", "التدريب", "التطبيقات"]}]}', 
   'published', 'beginner', 15, 'ar', 79.99);

-- Insert course modules
INSERT OR IGNORE INTO course_modules (course_id, title, description, module_order, content, duration_minutes) VALUES 
  (1, 'مقدمة عن Python وتحليل البيانات', 'تعلم أساسيات Python وأهميتها في تحليل البيانات', 1, '{"slides": [{"title": "مرحباً بكم في دورة Python", "content": "سنتعلم في هذه الدورة..."}, {"title": "ما هو Python؟", "content": "Python هي لغة برمجة..."}]}', 45),
  (1, 'مكتبة Pandas للبيانات', 'تعلم استخدام مكتبة Pandas لمعالجة البيانات', 2, '{"slides": [{"title": "مقدمة عن Pandas", "content": "Pandas هي مكتبة قوية..."}, {"title": "قراءة الملفات", "content": "يمكننا قراءة ملفات CSV..."}]}', 60),
  (1, 'التصور باستخدام Matplotlib', 'إنشاء الرسوم البيانية والتصورات', 3, '{"slides": [{"title": "أهمية التصور", "content": "التصور يساعدنا على..."}, {"title": "أنواع الرسوم", "content": "هناك أنواع مختلفة من الرسوم..."}]}', 50),
  (2, 'مقدمة في الذكاء الاصطناعي', 'فهم مفاهيم وأساسيات الذكاء الاصطناعي', 1, '{"slides": [{"title": "ما هو الذكاء الاصطناعي؟", "content": "الذكاء الاصطناعي هو..."}, {"title": "تطبيقات الذكاء الاصطناعي", "content": "نجد الذكاء الاصطناعي في..."}]}', 40),
  (2, 'أساسيات تعلم الآلة', 'تعلم المفاهيم الأساسية لتعلم الآلة', 2, '{"slides": [{"title": "ما هو تعلم الآلة؟", "content": "تعلم الآلة هو فرع من..."}, {"title": "أنواع التعلم", "content": "هناك ثلاثة أنواع رئيسية..."}]}', 55);

-- Insert test enrollments
INSERT OR IGNORE INTO enrollments (user_id, course_id, completion_status, progress_percentage) VALUES 
  (3, 1, 'in_progress', 45.0),
  (4, 1, 'enrolled', 0.0),
  (3, 2, 'completed', 100.0),
  (4, 2, 'in_progress', 25.0);

-- Insert user progress
INSERT OR IGNORE INTO user_progress (user_id, course_id, module_id, status, completion_percentage, time_spent_minutes) VALUES 
  (3, 1, 1, 'completed', 100.0, 45),
  (3, 1, 2, 'in_progress', 60.0, 35),
  (3, 1, 3, 'not_started', 0.0, 0),
  (4, 2, 1, 'completed', 100.0, 40),
  (4, 2, 2, 'not_started', 0.0, 0);

-- Insert sample assessments
INSERT OR IGNORE INTO assessments (course_id, module_id, title, description, questions, time_limit_minutes, passing_score) VALUES 
  (1, 1, 'اختبار أساسيات Python', 'اختبار لقياس فهم أساسيات Python', 
   '{"questions": [{"question": "ما هي لغة Python؟", "options": ["لغة برمجة", "نوع من الحيوانات", "برنامج تصميم"], "correct": 0}, {"question": "ما هي مكتبة Pandas؟", "options": ["للرسم", "لمعالجة البيانات", "للألعاب"], "correct": 1}]}', 
   15, 70.0),
  (2, 1, 'اختبار مفاهيم الذكاء الاصطناعي', 'اختبار أساسي حول الذكاء الاصطناعي', 
   '{"questions": [{"question": "ما هو الذكاء الاصطناعي؟", "options": ["محاكاة الذكاء البشري", "نوع من الكمبيوتر", "برنامج للألعاب"], "correct": 0}]}', 
   10, 80.0);

-- Insert sample AI interactions
INSERT OR IGNORE INTO ai_interactions (user_id, course_id, module_id, agent_type, interaction_type, user_message, ai_response, context) VALUES 
  (3, 1, 1, 'interaction', 'question', 'ما الفرق بين Python و Java؟', 'Python هي لغة برمجة مفسرة وسهلة التعلم، بينما Java هي لغة مترجمة وأكثر تعقيداً في البناء النحوي...', '{"module_topic": "Python basics"}'),
  (4, 2, 1, 'interaction', 'discussion', 'هل يمكن للذكاء الاصطناعي أن يحل محل البشر؟', 'هذا سؤال مهم جداً. الذكاء الاصطناعي يمكنه أتمتة بعض المهام، لكنه يكمل العمل البشري أكثر من أن يحل محله...', '{"discussion_topic": "AI impact"}');

-- Insert sample course reviews
INSERT OR IGNORE INTO course_reviews (user_id, course_id, rating, review_text) VALUES 
  (3, 2, 5, 'دورة ممتازة وشاملة، استفدت منها كثيراً في فهم أساسيات الذكاء الاصطناعي'),
  (4, 1, 4, 'دورة جيدة لكن تحتاج المزيد من الأمثلة العملية');

-- Insert sample notifications
INSERT OR IGNORE INTO notifications (user_id, title, message, type, related_course_id) VALUES 
  (3, 'مرحباً بك في المنصة', 'نرحب بك في منصة AI Tutor Suite. ابدأ رحلتك التعليمية الآن!', 'success', NULL),
  (3, 'وحدة جديدة متاحة', 'وحدة جديدة متاحة الآن في دورة تحليل البيانات', 'info', 1),
  (4, 'تهانينا!', 'لقد أكملت الوحدة الأولى بنجاح', 'success', 2);