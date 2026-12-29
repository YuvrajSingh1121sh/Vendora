const { z } = require('zod');
const registerSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, 'Name must contain at least 2 characters')
            .max(60, 'Name cannot exceed 60 characters'),

        email: z
            .string()
            .trim()
            .email('Please provide a valid email address')
            .transform((value) => value.toLowerCase()),

        password: z
            .string()
            .min(8, 'Password must contain at least 8 characters')
            .max(72, 'Password cannot exceed 72 characters'),
    }),
});

const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .email('Please provide a valid email address')
            .transform((value) => value.toLowerCase()),

        password: z
            .string()
            .min(1, 'Password is required'),
    }),
});

module.exports = {
    registerSchema,
    loginSchema,
};
