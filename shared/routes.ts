import { z } from 'zod';
import { insertRoleBlueprintSchema, insertCandidateSchema, insertExpertEvaluationSchema, roleBlueprints, candidates, aiEvidence, expertEvaluations } from './schema';

// Shared Error Schemas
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
  roleBlueprints: {
    list: {
      method: 'GET' as const,
      path: '/api/role-blueprints' as const,
      responses: {
        200: z.array(z.custom<typeof roleBlueprints.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/role-blueprints/:id' as const,
      responses: {
        200: z.custom<typeof roleBlueprints.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/role-blueprints' as const,
      input: insertRoleBlueprintSchema,
      responses: {
        201: z.custom<typeof roleBlueprints.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  candidates: {
    list: {
      method: 'GET' as const,
      path: '/api/candidates' as const,
      responses: {
        200: z.array(z.custom<typeof candidates.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/candidates/:id' as const,
      responses: {
        200: z.custom<typeof candidates.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/candidates' as const,
      input: insertCandidateSchema,
      responses: {
        201: z.custom<typeof candidates.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    // New endpoint to trigger AI analysis manually if needed (or automatic on create)
    analyze: {
      method: 'POST' as const,
      path: '/api/candidates/:id/analyze' as const,
      input: z.object({ roleBlueprintId: z.number() }),
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      }
    }
  },
  aiEvidence: {
    getByCandidate: {
      method: 'GET' as const,
      path: '/api/candidates/:id/evidence' as const,
      responses: {
        200: z.array(z.custom<typeof aiEvidence.$inferSelect>()),
        404: errorSchemas.notFound,
      },
    },
  },
  expertEvaluations: {
    create: {
      method: 'POST' as const,
      path: '/api/evaluations' as const,
      input: insertExpertEvaluationSchema,
      responses: {
        201: z.custom<typeof expertEvaluations.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    getByCandidate: {
      method: 'GET' as const,
      path: '/api/candidates/:id/evaluations' as const,
      responses: {
        200: z.array(z.custom<typeof expertEvaluations.$inferSelect>()),
      },
    },
    generateReport: {
      method: 'POST' as const,
      path: '/api/candidates/:id/report' as const,
      responses: {
        200: z.object({
          overall_score: z.number(),
          strengths: z.array(z.string()),
          risks: z.array(z.string()),
          confidence: z.string(),
          summary: z.string(),
        }),
      }
    }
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
