// Authentication and Authorization System
// نظام المصادقة والتفويض للمنصة

import { sign, verify } from 'hono/jwt';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'instructor' | 'student';
  avatar_url?: string;
  preferences?: {
    language: 'ar' | 'en';
    theme: 'light' | 'dark';
    notifications: boolean;
  };
  created_at: Date;
  last_login?: Date;
}

export interface AuthContext {
  user?: User;
  token?: string;
  permissions: string[];
}

export interface JWTPayload {
  sub: string; // user id
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export class AuthService {
  private jwtSecret: string;
  private tokenExpiry: number = 24 * 60 * 60; // 24 hours in seconds

  constructor(jwtSecret: string = 'ai-tutor-suite-secret-key') {
    this.jwtSecret = jwtSecret;
  }

  /**
   * توليد JWT token للمستخدم
   */
  async generateToken(user: User): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    
    const payload: JWTPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      iat: now,
      exp: now + this.tokenExpiry
    };

    return await sign(payload, this.jwtSecret);
  }

  /**
   * التحقق من صحة JWT token
   */
  async verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      const payload = await verify(token, this.jwtSecret) as JWTPayload;
      
      // التحقق من انتهاء صلاحية التوكن
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) {
        return null;
      }

      return payload;
    } catch (error) {
      console.error('خطأ في التحقق من التوكن:', error);
      return null;
    }
  }

  /**
   * استخراج التوكن من headers
   */
  extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    
    return authHeader.substring(7); // Remove 'Bearer ' prefix
  }

  /**
   * التحقق من الصلاحيات
   */
  hasPermission(userRole: string, requiredPermission: string): boolean {
    const rolePermissions = this.getRolePermissions(userRole);
    return rolePermissions.includes(requiredPermission) || rolePermissions.includes('*');
  }

  /**
   * الحصول على صلاحيات الدور
   */
  private getRolePermissions(role: string): string[] {
    const permissions = {
      admin: [
        '*', // جميع الصلاحيات
        'users:create',
        'users:read',
        'users:update',
        'users:delete',
        'courses:create',
        'courses:read',
        'courses:update',
        'courses:delete',
        'content:create',
        'content:update',
        'content:delete',
        'analytics:read',
        'system:manage'
      ],
      instructor: [
        'courses:create',
        'courses:read',
        'courses:update',
        'courses:delete', // own courses only
        'content:create',
        'content:update',
        'content:delete', // own content only
        'students:read',
        'analytics:read', // own courses only
        'interaction:moderate'
      ],
      student: [
        'courses:read', // enrolled courses only
        'content:read', // enrolled content only
        'progress:read',
        'progress:update', // own progress only
        'interaction:participate',
        'profile:update' // own profile only
      ]
    };

    return permissions[role as keyof typeof permissions] || [];
  }

  /**
   * تشفير كلمة المرور
   */
  async hashPassword(password: string): Promise<string> {
    // في البيئة الحقيقية، استخدم bcrypt أو argon2
    // هنا نستخدم طريقة بسيطة للتشفير
    const encoder = new TextEncoder();
    const data = encoder.encode(password + this.jwtSecret);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * التحقق من كلمة المرور
   */
  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    const hash = await this.hashPassword(password);
    return hash === hashedPassword;
  }

  /**
   * إنشاء رمز إعادة تعيين كلمة المرور
   */
  generateResetToken(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * التحقق من قوة كلمة المرور
   */
  validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    // الطول
    if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
    }

    // أحرف كبيرة
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('يجب أن تحتوي على حرف كبير واحد على الأقل');
    }

    // أحرف صغيرة
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('يجب أن تحتوي على حرف صغير واحد على الأقل');
    }

    // أرقام
    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push('يجب أن تحتوي على رقم واحد على الأقل');
    }

    // رموز خاصة
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 1;
    } else {
      feedback.push('يجب أن تحتوي على رمز خاص واحد على الأقل');
    }

    return {
      isValid: score >= 3,
      score,
      feedback
    };
  }

  /**
   * إنشاء session معرف فريد
   */
  generateSessionId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
}

/**
 * Middleware للمصادقة
 */
export function authMiddleware(authService: AuthService) {
  return async (c: any, next: any) => {
    try {
      const authHeader = c.req.header('Authorization');
      const token = authService.extractTokenFromHeader(authHeader);

      if (!token) {
        return c.json({ 
          status: 'error', 
          message: 'التوكن مطلوب للوصول',
          code: 'TOKEN_REQUIRED'
        }, 401);
      }

      const payload = await authService.verifyToken(token);
      
      if (!payload) {
        return c.json({ 
          status: 'error', 
          message: 'التوكن غير صالح أو منتهي الصلاحية',
          code: 'INVALID_TOKEN'
        }, 401);
      }

      // إضافة معلومات المستخدم للسياق
      c.set('user', {
        id: payload.sub,
        email: payload.email,
        role: payload.role
      });

      c.set('permissions', authService.getRolePermissions(payload.role));

      await next();
    } catch (error) {
      console.error('خطأ في middleware المصادقة:', error);
      return c.json({ 
        status: 'error', 
        message: 'خطأ في التحقق من الهوية',
        code: 'AUTH_ERROR'
      }, 500);
    }
  };
}

/**
 * Middleware للتحقق من الصلاحيات
 */
export function requirePermission(permission: string, authService: AuthService) {
  return async (c: any, next: any) => {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        status: 'error', 
        message: 'يجب تسجيل الدخول أولاً',
        code: 'NOT_AUTHENTICATED'
      }, 401);
    }

    if (!authService.hasPermission(user.role, permission)) {
      return c.json({ 
        status: 'error', 
        message: 'ليس لديك صلاحية للوصول لهذا المورد',
        code: 'INSUFFICIENT_PERMISSIONS',
        requiredPermission: permission,
        userRole: user.role
      }, 403);
    }

    await next();
  };
}

/**
 * Middleware للتحقق من الدور
 */
export function requireRole(roles: string | string[]) {
  return async (c: any, next: any) => {
    const user = c.get('user');
    
    if (!user) {
      return c.json({ 
        status: 'error', 
        message: 'يجب تسجيل الدخول أولاً',
        code: 'NOT_AUTHENTICATED'
      }, 401);
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(user.role)) {
      return c.json({ 
        status: 'error', 
        message: 'ليس لديك الدور المطلوب للوصول لهذا المورد',
        code: 'INSUFFICIENT_ROLE',
        requiredRoles: allowedRoles,
        userRole: user.role
      }, 403);
    }

    await next();
  };
}

/**
 * تحديد معدل الطلبات (Rate Limiting)
 */
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private limit: number;
  private windowMs: number;

  constructor(limit: number = 100, windowMs: number = 15 * 60 * 1000) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    
    // إزالة الطلبات القديمة
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.limit) {
      return false;
    }

    validRequests.push(now);
    this.requests.set(identifier, validRequests);
    
    return true;
  }

  getRemainingRequests(identifier: string): number {
    const requests = this.requests.get(identifier) || [];
    const now = Date.now();
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    return Math.max(0, this.limit - validRequests.length);
  }
}

/**
 * Middleware لتحديد معدل الطلبات
 */
export function rateLimitMiddleware(rateLimiter: RateLimiter) {
  return async (c: any, next: any) => {
    const clientIP = c.req.header('cf-connecting-ip') || 
                    c.req.header('x-forwarded-for') || 
                    'unknown';
    
    if (!rateLimiter.isAllowed(clientIP)) {
      const remaining = rateLimiter.getRemainingRequests(clientIP);
      
      return c.json({
        status: 'error',
        message: 'تم تجاوز الحد المسموح من الطلبات',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil(rateLimiter.windowMs / 1000),
        remaining
      }, 429);
    }

    await next();
  };
}

// إنشاء instances افتراضية
export const authService = new AuthService();
export const rateLimiter = new RateLimiter();