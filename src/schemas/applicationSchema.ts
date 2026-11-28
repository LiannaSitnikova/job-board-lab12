import { z } from 'zod';

export const jobApplicationSchema = z.object({
  fullName: z.string().trim().min(2, "Вкажіть ім'я та прізвище (мінімум 2 символи)"),
  email: z.string().trim().email('Введіть коректну електронну адресу'),
  status: z.enum(['applied', 'interview', 'offer', 'rejected']),
  note: z.string().trim().max(300, 'Нотатка не повинна перевищувати 300 символів'),
});

export type JobApplicationFormValues = z.infer<typeof jobApplicationSchema>;

export const customApplicationSchema = z.object({
  jobTitle: z.string().trim().min(3, 'Вкажіть назву позиції (мінімум 3 символи)'),
  companyName: z.string().trim().min(2, 'Вкажіть назву компанії (мінімум 2 символи)'),
  category: z.string().trim().min(2, 'Вкажіть напрям або категорію'),
  status: z.enum(['applied', 'interview', 'offer', 'rejected']),
  note: z.string().trim().max(300, 'Нотатка не повинна перевищувати 300 символів'),
});

export type CustomApplicationFormValues = z.infer<typeof customApplicationSchema>;