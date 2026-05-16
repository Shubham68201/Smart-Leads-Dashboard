import { Request, Response, NextFunction } from 'express';

interface ValidationRule {
  field: string;
  required?: boolean;
  type?: 'string' | 'email' | 'enum';
  enumValues?: string[];
  minLength?: number;
  maxLength?: number;
}

const validateEmail = (email: string): boolean => /^\S+@\S+\.\S+$/.test(email);

export const validate = (rules: ValidationRule[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${rule.field} is required`);
        continue;
      }

      if (!rule.required && (value === undefined || value === null || value === '')) {
        continue;
      }

      if (rule.type === 'email' && !validateEmail(value)) {
        errors.push(`${rule.field} must be a valid email`);
      }

      if (rule.type === 'enum' && rule.enumValues && !rule.enumValues.includes(value)) {
        errors.push(`${rule.field} must be one of: ${rule.enumValues.join(', ')}`);
      }

      if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
        errors.push(`${rule.field} must be at least ${rule.minLength} characters`);
      }

      if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
        errors.push(`${rule.field} cannot exceed ${rule.maxLength} characters`);
      }
    }

    if (errors.length > 0) {
      res.status(400).json({ success: false, message: errors.join('. ') });
      return;
    }

    next();
  };
};

export const registerValidation = validate([
  { field: 'name', required: true, type: 'string', minLength: 2, maxLength: 50 },
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string', minLength: 6 },
  { field: 'role', required: false, type: 'enum', enumValues: ['admin', 'sales'] },
]);

export const loginValidation = validate([
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string' },
]);

export const leadValidation = validate([
  { field: 'name', required: true, type: 'string', minLength: 2, maxLength: 100 },
  { field: 'email', required: true, type: 'email' },
  { field: 'source', required: true, type: 'enum', enumValues: ['Website', 'Instagram', 'Referral'] },
  { field: 'status', required: false, type: 'enum', enumValues: ['New', 'Contacted', 'Qualified', 'Lost'] },
]);
