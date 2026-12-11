import { loginSchema, registerSchema } from '../src/features/auth/validation';

describe('Auth Zod Validation Schemas', () => {
  describe('loginSchema', () => {
    it('accepts valid username and password', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('rejects empty username and short password', () => {
      const result = loginSchema.safeParse({
        username: '',
        password: '123',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('accepts complete matching registration fields', () => {
      const result = registerSchema.safeParse({
        firstName: 'Nesandu',
        lastName: 'Wedippuliarachchi',
        username: 'nesandu_dev',
        email: 'nesandu@example.com',
        password: 'secretPassword1',
        confirmPassword: 'secretPassword1',
      });
      expect(result.success).toBe(true);
    });

    it('rejects mismatched passwords and invalid email', () => {
      const result = registerSchema.safeParse({
        firstName: 'Nesandu',
        lastName: 'Wedippuliarachchi',
        username: 'nesandu_dev',
        email: 'not-an-email',
        password: 'secretPassword1',
        confirmPassword: 'differentPassword',
      });
      expect(result.success).toBe(false);
    });
  });
});