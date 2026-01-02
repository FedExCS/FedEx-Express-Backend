import { z } from 'zod';
import { insertUserSchema, insertShipmentSchema, users, services, shipments } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    // Replit Auth will handle actual login, but we might need a 'me' endpoint if not using the integration's default
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.null(),
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/register',
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.void(),
      },
    },
  },
  services: {
    list: {
      method: 'GET' as const,
      path: '/api/services',
      responses: {
        200: z.array(z.custom<typeof services.$inferSelect>()),
      },
    },
  },
  shipments: {
    create: {
      method: 'POST' as const,
      path: '/api/shipments',
      input: insertShipmentSchema,
      responses: {
        201: z.custom<typeof shipments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/shipments',
      responses: {
        200: z.array(z.custom<typeof shipments.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/shipments/:id',
      responses: {
        200: z.custom<typeof shipments.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    track: {
      method: 'GET' as const,
      path: '/api/tracking/:trackingNumber',
      responses: {
        200: z.custom<typeof shipments.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
