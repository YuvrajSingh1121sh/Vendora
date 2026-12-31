const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const addressSchema = z.object({
    street: z.string().trim().max(200).optional(),
    city: z.string().trim().max(100).optional(),
    state: z.string().trim().max(100).optional(),
    country: z.string().trim().max(100).optional(),
    postalCode: z.string().trim().max(30).optional(),
});

const updateVendorProfileSchema = z.object({
    body: z
        .object({
            storeName: z
                .string()
                .trim()
                .min(2, 'Store name must be at least 2 characters')
                .max(100, 'Store name cannot exceed 100 characters')
                .optional(),
            description: z
                .string()
                .trim()
                .max(1000, 'Description cannot exceed 1000 characters')
                .optional(),
            logo: z.string().trim().optional(),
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
            businessLicense: z.string().trim().optional(),
            address: addressSchema.optional(),
        })
        .refine((data) => Object.keys(data).length > 0, {
            message: 'At least one field must be provided for update',
        }),
});

const listApplicationsSchema = z.object({
    query: z.object({
        status: z.enum(['pending', 'approved', 'rejected']).optional(),
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
    }),
});

const applicationIdParamSchema = z.object({
    params: z.object({
        id: z.string().regex(objectIdRegex, 'Invalid vendor application ID'),
    }),
});

const rejectApplicationSchema = z.object({
    params: z.object({
        id: z.string().regex(objectIdRegex, 'Invalid vendor application ID'),
    }),
    body: z.object({
        rejectionReason: z
            .string()
            .trim()
            .min(5, 'Rejection reason must be at least 5 characters')
            .max(500, 'Rejection reason cannot exceed 500 characters'),
    }),
});

module.exports = {
    updateVendorProfileSchema,
    listApplicationsSchema,
    applicationIdParamSchema,
    rejectApplicationSchema,
};
