// Authentication API Routes
// واجهات برمجة التطبيقات للمصادقة والتفويض

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { 
  authService, 
  rateLimiter, 
  authMiddleware, 
  requireRole,
  rateLimitMiddleware,
  User 
} from '../lib/auth';

type Bindings = {
  DB?: D1Database;
  KV?: KVNamespace;
}

const app = new Hono<{ Bindings: Bindings }>();

// تمكين CORS
app.use('*', cors());

// تحديد معدل الطلبات للمصادقة
app.use('*', rateLimitMiddleware(rateLimiter));

/**
 * تسجيل حساب جديد
 */
app.post('/register', async (c) => {
  try {
    const { email, name, password, role = 'student' } = await c.req.json();

    // التحقق من البيانات المطلوبة
    if (!email || !name || !password) {
      return c.json({
        status: 'error',
        message: 'البريد الإلكتروني والاسم وكلمة المرور مطلوبة',
        code: 'MISSING_FIELDS'
      }, 400);
    }

    // التحقق من قوة كلمة المرور
    const passwordValidation = authService.validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      return c.json({
        status: 'error',
        message: 'كلمة المرور ضعيفة',
        code: 'WEAK_PASSWORD',
        feedback: passwordValidation.feedback
      }, 400);
    }

    // التحقق من صحة البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({
        status: 'error',
        message: 'البريد الإلكتروني غير صحيح',
        code: 'INVALID_EMAIL'
      }, 400);
    }

    // في البيئة الحقيقية، التحقق من وجود المستخدم في قاعدة البيانات
    const { env } = c;
    
    if (env.DB) {
      // التحقق من وجود البريد الإلكتروني
      const existingUser = await env.DB.prepare(
        'SELECT id FROM users WHERE email = ?'
      ).bind(email).first();

      if (existingUser) {
        return c.json({
          status: 'error',
          message: 'البريد الإلكتروني مستخدم مسبقاً',
          code: 'EMAIL_EXISTS'
        }, 409);
      }

      // تشفير كلمة المرور
      const hashedPassword = await authService.hashPassword(password);

      // إنشاء المستخدم في قاعدة البيانات
      const userId = crypto.randomUUID();
      const preferences = JSON.stringify({
        language: 'ar',
        theme: 'light',
        notifications: true
      });

      await env.DB.prepare(`
        INSERT INTO users (id, email, name, password_hash, role, preferences, created_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      `).bind(userId, email, name, hashedPassword, role, preferences).run();

      // إنشاء التوكن
      const user: User = {
        id: userId,
        email,
        name,
        role: role as any,
        preferences: {
          language: 'ar',
          theme: 'light',
          notifications: true
        },
        created_at: new Date()
      };

      const token = await authService.generateToken(user);

      return c.json({
        status: 'success',
        message: 'تم إنشاء الحساب بنجاح',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            preferences: user.preferences
          },
          token,
          expiresIn: '24h'
        }
      });
    } else {
      // محاكاة في حالة عدم توفر قاعدة البيانات
      const user: User = {
        id: crypto.randomUUID(),
        email,
        name,
        role: role as any,
        created_at: new Date()
      };

      const token = await authService.generateToken(user);

      return c.json({
        status: 'success',
        message: 'تم إنشاء الحساب بنجاح (وضع المحاكاة)',
        data: { user, token, expiresIn: '24h' }
      });
    }

  } catch (error) {
    console.error('خطأ في التسجيل:', error);
    return c.json({
      status: 'error',
      message: 'حدث خطأ أثناء إنشاء الحساب',
      code: 'REGISTRATION_ERROR'
    }, 500);
  }
});

/**
 * تسجيل الدخول
 */
app.post('/login', async (c) => {
  try {
    const { email, password, remember = false } = await c.req.json();

    if (!email || !password) {
      return c.json({
        status: 'error',
        message: 'البريد الإلكتروني وكلمة المرور مطلوبان',
        code: 'MISSING_CREDENTIALS'
      }, 400);
    }

    const { env } = c;

    if (env.DB) {
      // البحث عن المستخدم في قاعدة البيانات
      const dbUser = await env.DB.prepare(
        'SELECT id, email, name, password_hash, role, preferences FROM users WHERE email = ?'
      ).bind(email).first() as any;

      if (!dbUser) {
        return c.json({
          status: 'error',
          message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
          code: 'INVALID_CREDENTIALS'
        }, 401);
      }

      // التحقق من كلمة المرور
      const isPasswordValid = await authService.verifyPassword(password, dbUser.password_hash);

      if (!isPasswordValid) {
        return c.json({
          status: 'error',
          message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
          code: 'INVALID_CREDENTIALS'
        }, 401);
      }

      // تحديث آخر تسجيل دخول
      await env.DB.prepare(
        'UPDATE users SET updated_at = datetime(\'now\') WHERE id = ?'
      ).bind(dbUser.id).run();

      // إنشاء التوكن
      const user: User = {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
        preferences: dbUser.preferences ? JSON.parse(dbUser.preferences) : undefined,
        created_at: new Date(),
        last_login: new Date()
      };

      const token = await authService.generateToken(user);

      return c.json({
        status: 'success',
        message: 'تم تسجيل الدخول بنجاح',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            preferences: user.preferences
          },
          token,
          expiresIn: remember ? '30d' : '24h'
        }
      });

    } else {
      // محاكاة تسجيل الدخول للمستخدمين التجريبيين
      const testUsers = [
        { 
          email: 'admin@ai-tutor.com', 
          password: 'admin123', 
          name: 'مدير النظام', 
          role: 'admin' 
        },
        { 
          email: 'instructor@ai-tutor.com', 
          password: 'instructor123', 
          name: 'د. أحمد محمد', 
          role: 'instructor' 
        },
        { 
          email: 'student@ai-tutor.com', 
          password: 'student123', 
          name: 'فاطمة علي', 
          role: 'student' 
        }
      ];

      const testUser = testUsers.find(u => 
        u.email === email && u.password === password
      );

      if (!testUser) {
        return c.json({
          status: 'error',
          message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
          code: 'INVALID_CREDENTIALS'
        }, 401);
      }

      const user: User = {
        id: crypto.randomUUID(),
        email: testUser.email,
        name: testUser.name,
        role: testUser.role as any,
        created_at: new Date(),
        last_login: new Date()
      };

      const token = await authService.generateToken(user);

      return c.json({
        status: 'success',
        message: 'تم تسجيل الدخول بنجاح (وضع المحاكاة)',
        data: { user, token, expiresIn: '24h' }
      });
    }

  } catch (error) {
    console.error('خطأ في تسجيل الدخول:', error);
    return c.json({
      status: 'error',
      message: 'حدث خطأ أثناء تسجيل الدخول',
      code: 'LOGIN_ERROR'
    }, 500);
  }
});

/**
 * تسجيل الخروج
 */
app.post('/logout', authMiddleware(authService), async (c) => {
  try {
    // في البيئة الحقيقية، يمكن إضافة التوكن لقائمة سوداء
    // أو إلغاء صلاحيته في قاعدة البيانات/KV
    
    const user = c.get('user');
    
    return c.json({
      status: 'success',
      message: 'تم تسجيل الخروج بنجاح',
      data: {
        userId: user.id,
        logoutTime: new Date().toISOString()
      }
    });
  } catch (error) {
    return c.json({
      status: 'error',
      message: 'حدث خطأ أثناء تسجيل الخروج',
      code: 'LOGOUT_ERROR'
    }, 500);
  }
});

/**
 * الحصول على ملف المستخدم الشخصي
 */
app.get('/profile', authMiddleware(authService), async (c) => {
  try {
    const user = c.get('user');
    const { env } = c;

    if (env.DB) {
      const dbUser = await env.DB.prepare(
        'SELECT id, email, name, role, preferences, created_at FROM users WHERE id = ?'
      ).bind(user.id).first() as any;

      if (!dbUser) {
        return c.json({
          status: 'error',
          message: 'المستخدم غير موجود',
          code: 'USER_NOT_FOUND'
        }, 404);
      }

      return c.json({
        status: 'success',
        data: {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
          preferences: dbUser.preferences ? JSON.parse(dbUser.preferences) : null,
          created_at: dbUser.created_at
        }
      });
    } else {
      // محاكاة
      return c.json({
        status: 'success',
        data: user
      });
    }

  } catch (error) {
    return c.json({
      status: 'error',
      message: 'حدث خطأ في جلب الملف الشخصي',
      code: 'PROFILE_ERROR'
    }, 500);
  }
});

/**
 * تحديث الملف الشخصي
 */
app.put('/profile', authMiddleware(authService), async (c) => {
  try {
    const user = c.get('user');
    const { name, preferences } = await c.req.json();
    const { env } = c;

    if (env.DB) {
      let updateFields = [];
      let updateValues = [];

      if (name) {
        updateFields.push('name = ?');
        updateValues.push(name);
      }

      if (preferences) {
        updateFields.push('preferences = ?');
        updateValues.push(JSON.stringify(preferences));
      }

      updateFields.push('updated_at = datetime(\'now\')');
      updateValues.push(user.id);

      const query = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
      
      await env.DB.prepare(query).bind(...updateValues).run();

      return c.json({
        status: 'success',
        message: 'تم تحديث الملف الشخصي بنجاح'
      });
    } else {
      // محاكاة
      return c.json({
        status: 'success',
        message: 'تم تحديث الملف الشخصي بنجاح (وضع المحاكاة)'
      });
    }

  } catch (error) {
    return c.json({
      status: 'error',
      message: 'حدث خطأ في تحديث الملف الشخصي',
      code: 'PROFILE_UPDATE_ERROR'
    }, 500);
  }
});

/**
 * تغيير كلمة المرور
 */
app.put('/change-password', authMiddleware(authService), async (c) => {
  try {
    const user = c.get('user');
    const { currentPassword, newPassword } = await c.req.json();

    if (!currentPassword || !newPassword) {
      return c.json({
        status: 'error',
        message: 'كلمة المرور الحالية والجديدة مطلوبتان',
        code: 'MISSING_PASSWORDS'
      }, 400);
    }

    // التحقق من قوة كلمة المرور الجديدة
    const passwordValidation = authService.validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      return c.json({
        status: 'error',
        message: 'كلمة المرور الجديدة ضعيفة',
        code: 'WEAK_PASSWORD',
        feedback: passwordValidation.feedback
      }, 400);
    }

    const { env } = c;

    if (env.DB) {
      // الحصول على كلمة المرور المشفرة الحالية
      const dbUser = await env.DB.prepare(
        'SELECT password_hash FROM users WHERE id = ?'
      ).bind(user.id).first() as any;

      if (!dbUser) {
        return c.json({
          status: 'error',
          message: 'المستخدم غير موجود',
          code: 'USER_NOT_FOUND'
        }, 404);
      }

      // التحقق من كلمة المرور الحالية
      const isCurrentPasswordValid = await authService.verifyPassword(
        currentPassword, 
        dbUser.password_hash
      );

      if (!isCurrentPasswordValid) {
        return c.json({
          status: 'error',
          message: 'كلمة المرور الحالية غير صحيحة',
          code: 'INVALID_CURRENT_PASSWORD'
        }, 400);
      }

      // تشفير كلمة المرور الجديدة وحفظها
      const newHashedPassword = await authService.hashPassword(newPassword);
      
      await env.DB.prepare(
        'UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?'
      ).bind(newHashedPassword, user.id).run();

      return c.json({
        status: 'success',
        message: 'تم تغيير كلمة المرور بنجاح'
      });
    } else {
      // محاكاة
      return c.json({
        status: 'success',
        message: 'تم تغيير كلمة المرور بنجاح (وضع المحاكاة)'
      });
    }

  } catch (error) {
    return c.json({
      status: 'error',
      message: 'حدث خطأ في تغيير كلمة المرور',
      code: 'PASSWORD_CHANGE_ERROR'
    }, 500);
  }
});

/**
 * التحقق من صحة التوكن
 */
app.post('/verify', async (c) => {
  try {
    const { token } = await c.req.json();

    if (!token) {
      return c.json({
        status: 'error',
        message: 'التوكن مطلوب',
        code: 'TOKEN_REQUIRED'
      }, 400);
    }

    const payload = await authService.verifyToken(token);

    if (!payload) {
      return c.json({
        status: 'error',
        message: 'التوكن غير صالح أو منتهي الصلاحية',
        code: 'INVALID_TOKEN'
      }, 401);
    }

    return c.json({
      status: 'success',
      message: 'التوكن صالح',
      data: {
        userId: payload.sub,
        email: payload.email,
        role: payload.role,
        expiresAt: new Date(payload.exp * 1000).toISOString()
      }
    });

  } catch (error) {
    return c.json({
      status: 'error',
      message: 'حدث خطأ في التحقق من التوكن',
      code: 'VERIFICATION_ERROR'
    }, 500);
  }
});

/**
 * قائمة المستخدمين (للمديرين فقط)
 */
app.get('/users', authMiddleware(authService), requireRole(['admin']), async (c) => {
  try {
    const { env } = c;

    if (env.DB) {
      const users = await env.DB.prepare(
        'SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC'
      ).all();

      return c.json({
        status: 'success',
        data: users.results,
        count: users.results?.length || 0
      });
    } else {
      // محاكاة
      return c.json({
        status: 'success',
        data: [
          { id: '1', email: 'admin@ai-tutor.com', name: 'مدير النظام', role: 'admin' },
          { id: '2', email: 'instructor@ai-tutor.com', name: 'د. أحمد محمد', role: 'instructor' },
          { id: '3', email: 'student@ai-tutor.com', name: 'فاطمة علي', role: 'student' }
        ],
        count: 3
      });
    }

  } catch (error) {
    return c.json({
      status: 'error',
      message: 'حدث خطأ في جلب قائمة المستخدمين',
      code: 'USERS_FETCH_ERROR'
    }, 500);
  }
});

export default app;