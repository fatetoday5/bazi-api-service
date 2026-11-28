import { z } from 'zod';

export const SUPPORTED_LANGUAGES = [
  'en',
  'zh-CN',
  'zh-TW',
  'zh',
  'zh-HK',
  'es',
  'fr',
  'English',
  'Simplified Chinese',
  'Traditional Chinese',
  'Spanish',
  'French',
] as const;

export const baziValidationSchema = z.object({
  body: z.object({
    birthDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'birthDate must be in YYYY-MM-DD format'),
    birthTime: z
      .string()
      .regex(/^(\d{2}:\d{2}|)$/, 'birthTime must be in HH:mm format or empty')
      .optional(),
    gender: z.enum(['male', 'female']),
    timezone: z.string().optional().default('Asia/Shanghai'),
    longitude: z
      .number()
      .min(-180, 'longitude must be between -180 and 180')
      .max(180, 'longitude must be between -180 and 180')
      .optional(),
    language: z.enum(SUPPORTED_LANGUAGES).optional().default('en'),
  }),
});
