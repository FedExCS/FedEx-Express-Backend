import { z } from 'zod';
import { users, shipments, shipmentEvents, registerSchema, loginSchema, createShipmentSchema, addEventSchema, services } from './schema';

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
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.object({
          id: z.string(),
          name: z.string(),
          email: z.string(),
          isAdmin: z.boolean(),
        }),
        401: z.null(),
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: registerSchema,
      responses: {
        200: z.object({
          token: z.string(),
          user: z.object({ id: z.string(), name: z.string(), email: z.string(), isAdmin: z.boolean() }),
        }),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: loginSchema,
      responses: {
        200: z.object({
          token: z.string(),
          user: z.object({ id: z.string(), name: z.string(), email: z.string(), isAdmin: z.boolean() }),
        }),
        400: errorSchemas.validation,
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
      input: createShipmentSchema,
      responses: {
        200: z.object({ shipment: z.custom<typeof shipments.$inferSelect>() }),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/shipments',
      responses: {
        200: z.object({ shipments: z.array(z.custom<typeof shipments.$inferSelect>()) }),
      },
    },
    track: {
      method: 'GET' as const,
      path: '/api/shipments/track/:trackingId',
      responses: {
        200: z.object({ 
          shipment: z.custom<typeof shipments.$inferSelect>(),
          events: z.array(z.custom<typeof shipmentEvents.$inferSelect>())
        }),
        404: errorSchemas.notFound,
      },
    },
    addEvent: {
      method: 'POST' as const,
      path: '/api/shipments/:trackingId/event',
      input: addEventSchema,
      responses: {
        200: z.object({ 
          shipment: z.custom<typeof shipments.$inferSelect>(),
          event: z.custom<typeof shipmentEvents.$inferSelect>()
        }),
        404: errorSchemas.notFound,
      },
    },
  },
  admin: {
    users: {
      method: 'GET' as const,
      path: '/api/admin/users',
      responses: {
        200: z.object({ users: z.array(z.object({ id: z.string(), name: z.string(), email: z.string(), isAdmin: z.boolean(), createdAt: z.date() })) }),
      },
    },
    shipments: {
      method: 'GET' as const,
      path: '/api/admin/shipments',
      responses: {
        200: z.object({ shipments: z.array(z.custom<typeof shipments.$inferSelect>()) }),
      },
    },
    updateUser: {
      method: 'PATCH' as const,
      path: '/api/admin/users/:id',
      input: z.object({ isAdmin: z.boolean() }),
      responses: {
        200: z.object({ user: z.object({ id: z.string(), name: z.string(), email: z.string(), isAdmin: z.boolean() }) }),
        404: errorSchemas.notFound,
      },
    },
    deleteShipment: {
      method: 'DELETE' as const,
      path: '/api/admin/shipments/:id',
      responses: {
        200: z.object({ success: z.boolean() }),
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
