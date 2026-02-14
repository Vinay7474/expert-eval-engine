import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Export Auth and Chat models
export * from "./models/auth";
export * from "./models/chat";

// === APPLICATION SPECIFIC TABLES ===

// Layer 1: Role Blueprints
export const roleBlueprints = pgTable("role_blueprints", {
  id: serial("id").primaryKey(),
  roleName: text("role_name").notNull(),
  description: text("description").notNull(),
  // Signals: Array of { name, description, weight, minimumScore, critical }
  signals: jsonb("signals").notNull().$type<Array<{
    name: string;
    description: string;
    weight: number;
    minimumScore: number;
    critical: boolean;
  }>>(),
  createdBy: text("created_by").notNull(), // Replit User ID
  createdAt: timestamp("created_at").defaultNow(),
});

// Layer 2 & 3: Candidates
export const candidates = pgTable("candidates", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  resumeText: text("resume_text").notNull(),
  // Structured project data (from form)
  structuredProjectData: jsonb("structured_project_data").$type<{
    title: string;
    description: string;
    techStack: string[];
    role: string;
  }[]>(),
  // Scenario answers (from form)
  scenarioAnswers: jsonb("scenario_answers").$type<Record<string, string>>(),
  // Layer 3: Pre-ranking score
  alignmentScore: integer("alignment_score"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Layer 2: AI Evidence
export const aiEvidence = pgTable("ai_evidence", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").references(() => candidates.id).notNull(),
  signalName: text("signal_name").notNull(),
  extractedEvidence: jsonb("extracted_evidence").$type<string[]>(), // Array of snippets
  confidence: text("confidence").notNull(), // 'High' | 'Medium' | 'Low'
  missingFlag: boolean("missing_flag").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Layer 4 & 5: Expert Evaluations
export const expertEvaluations = pgTable("expert_evaluations", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").references(() => candidates.id).notNull(),
  expertId: text("expert_id").notNull(), // Replit User ID
  // Map of signal_name -> score (1-5)
  signalScores: jsonb("signal_scores").notNull().$type<Record<string, number>>(),
  // Map of signal_name -> justification text
  justifications: jsonb("justifications").notNull().$type<Record<string, string>>(),
  // Map of signal_name -> confidence level
  confidenceLevels: jsonb("confidence_levels").$type<Record<string, "High" | "Medium" | "Low">>(),
  finalScore: decimal("final_score"),
  recommendationTier: text("recommendation_tier"), // "Strong Hire", "Hire", "No Hire", etc.
  riskFlags: jsonb("risk_flags").$type<string[]>(),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

// === SCHEMAS ===
export const insertRoleBlueprintSchema = createInsertSchema(roleBlueprints).omit({ id: true, createdAt: true });
export const insertCandidateSchema = createInsertSchema(candidates).omit({ id: true, createdAt: true, alignmentScore: true });
export const insertExpertEvaluationSchema = createInsertSchema(expertEvaluations).omit({ id: true, submittedAt: true, finalScore: true, recommendationTier: true, riskFlags: true });

// === TYPES ===
export type RoleBlueprint = typeof roleBlueprints.$inferSelect;
export type InsertRoleBlueprint = z.infer<typeof insertRoleBlueprintSchema>;
export type Candidate = typeof candidates.$inferSelect;
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type AiEvidence = typeof aiEvidence.$inferSelect;
export type ExpertEvaluation = typeof expertEvaluations.$inferSelect;
export type InsertExpertEvaluation = z.infer<typeof insertExpertEvaluationSchema>;
