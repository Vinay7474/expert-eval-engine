import { db } from "./db";
import {
  roleBlueprints, candidates, aiEvidence, expertEvaluations,
  type RoleBlueprint, type InsertRoleBlueprint,
  type Candidate, type InsertCandidate,
  type AiEvidence,
  type ExpertEvaluation, type InsertExpertEvaluation
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Role Blueprints
  createRoleBlueprint(blueprint: InsertRoleBlueprint): Promise<RoleBlueprint>;
  getRoleBlueprint(id: number): Promise<RoleBlueprint | undefined>;
  getRoleBlueprints(): Promise<RoleBlueprint[]>;

  // Candidates
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  getCandidate(id: number): Promise<Candidate | undefined>;
  getCandidates(): Promise<Candidate[]>;
  updateCandidateScore(id: number, score: number): Promise<void>;

  // AI Evidence
  createAiEvidence(evidence: typeof aiEvidence.$inferInsert): Promise<AiEvidence>;
  getAiEvidenceByCandidate(candidateId: number): Promise<AiEvidence[]>;
  
  // Expert Evaluations
  createExpertEvaluation(evaluation: InsertExpertEvaluation): Promise<ExpertEvaluation>;
  getExpertEvaluationsByCandidate(candidateId: number): Promise<ExpertEvaluation[]>;
}

export class DatabaseStorage implements IStorage {
  // Role Blueprints
  async createRoleBlueprint(blueprint: InsertRoleBlueprint): Promise<RoleBlueprint> {
    const [newItem] = await db.insert(roleBlueprints).values(blueprint).returning();
    return newItem;
  }
  async getRoleBlueprint(id: number): Promise<RoleBlueprint | undefined> {
    const [item] = await db.select().from(roleBlueprints).where(eq(roleBlueprints.id, id));
    return item;
  }
  async getRoleBlueprints(): Promise<RoleBlueprint[]> {
    return await db.select().from(roleBlueprints).orderBy(desc(roleBlueprints.createdAt));
  }

  // Candidates
  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const [newItem] = await db.insert(candidates).values(candidate).returning();
    return newItem;
  }
  async getCandidate(id: number): Promise<Candidate | undefined> {
    const [item] = await db.select().from(candidates).where(eq(candidates.id, id));
    return item;
  }
  async getCandidates(): Promise<Candidate[]> {
    return await db.select().from(candidates).orderBy(desc(candidates.createdAt));
  }
  async updateCandidateScore(id: number, score: number): Promise<void> {
    await db.update(candidates).set({ alignmentScore: score }).where(eq(candidates.id, id));
  }

  // AI Evidence
  async createAiEvidence(evidence: typeof aiEvidence.$inferInsert): Promise<AiEvidence> {
    const [newItem] = await db.insert(aiEvidence).values(evidence).returning();
    return newItem;
  }
  async getAiEvidenceByCandidate(candidateId: number): Promise<AiEvidence[]> {
    return await db.select().from(aiEvidence).where(eq(aiEvidence.candidateId, candidateId));
  }

  // Expert Evaluations
  async createExpertEvaluation(evaluation: InsertExpertEvaluation): Promise<ExpertEvaluation> {
    const [newItem] = await db.insert(expertEvaluations).values(evaluation).returning();
    return newItem;
  }
  async getExpertEvaluationsByCandidate(candidateId: number): Promise<ExpertEvaluation[]> {
    return await db.select().from(expertEvaluations).where(eq(expertEvaluations.candidateId, candidateId));
  }
}

export const storage = new DatabaseStorage();
