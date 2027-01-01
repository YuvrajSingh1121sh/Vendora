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

const vendorRegisterSchema = z.object({
    body: registerSchema.shape.body.extend({
        storeName: z
            .string()
            .trim()
            .min(2, 'Store name must contain at least 2 characters')
            .max(100, 'Store name cannot exceed 100 characters')
            .optional(),

        description: z
            .string()
            .trim()
            .max(1000, 'Description cannot exceed 1000 characters')
            .optional(),

        contactEmail: z
            .string()
            .trim()
            .email('Please provide a valid contact email address')
            .transform((value) => value.toLowerCase())
            .optional(),

        contactPhone: z
            .string()
            .trim()
            .max(30, 'Contact phone cannot exceed 30 characters')
            .optional(),

        businessLicense: z
            .string()
            .trim()
            .optional(),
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
    vendorRegisterSchema,
    loginSchema,
};
