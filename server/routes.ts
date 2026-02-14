import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { openai } from "./replit_integrations/image/client";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Role Blueprints ===
  app.get(api.roleBlueprints.list.path, async (req, res) => {
    const items = await storage.getRoleBlueprints();
    res.json(items);
  });

  app.get(api.roleBlueprints.get.path, async (req, res) => {
    const item = await storage.getRoleBlueprint(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  app.post(api.roleBlueprints.create.path, async (req, res) => {
    try {
      const input = api.roleBlueprints.create.input.parse(req.body);
      const item = await storage.createRoleBlueprint(input);
      res.status(201).json(item);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors[0].message });
      throw e;
    }
  });

  // === Candidates ===
  app.get(api.candidates.list.path, async (req, res) => {
    const items = await storage.getCandidates();
    res.json(items);
  });

  app.get(api.candidates.get.path, async (req, res) => {
    const item = await storage.getCandidate(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  app.post(api.candidates.create.path, async (req, res) => {
    try {
      const input = api.candidates.create.input.parse(req.body);
      const item = await storage.createCandidate(input);
      res.status(201).json(item);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors[0].message });
      throw e;
    }
  });

  // === AI ANALYSIS (Layer 2 & 3) ===
  app.post(api.candidates.analyze.path, async (req, res) => {
    try {
      const candidateId = Number(req.params.id);
      const { roleBlueprintId } = req.body;

      const candidate = await storage.getCandidate(candidateId);
      const blueprint = await storage.getRoleBlueprint(roleBlueprintId);

      if (!candidate || !blueprint) return res.status(404).json({ message: "Candidate or Blueprint not found" });

      // 1. Prepare Prompt for Evidence Extraction
      const systemPrompt = `You are an expert candidate evaluator. Your task is to extract evidence from a candidate's profile based on a specific role blueprint.
      
      ROLE BLUEPRINT:
      ${JSON.stringify(blueprint.signals, null, 2)}

      CANDIDATE DATA:
      Resume: ${candidate.resumeText}
      Projects: ${JSON.stringify(candidate.structuredProjectData)}
      Scenario Answers: ${JSON.stringify(candidate.scenarioAnswers)}

      INSTRUCTIONS:
      For each signal in the blueprint, extract specific evidence snippets. 
      Determine a confidence level (High, Medium, Low) based on the quantity and quality of evidence.
      Mark 'missing' as true if no evidence is found.
      
      Also, provide an overall "alignment_score" (0-100) based on how well the candidate matches the blueprint.

      OUTPUT FORMAT (JSON):
      {
        "evidence": [
          {
            "signal_name": "Exact Name from Blueprint",
            "extracted_evidence": ["Evidence 1", "Evidence 2"],
            "confidence": "High|Medium|Low",
            "missing_flag": boolean
          }
        ],
        "alignment_score": number
      }`;

      // 2. Call OpenAI
      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "system", content: systemPrompt }],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      // 3. Store Evidence
      if (result.evidence && Array.isArray(result.evidence)) {
        for (const item of result.evidence) {
          await storage.createAiEvidence({
            candidateId,
            signalName: item.signal_name,
            extractedEvidence: item.extracted_evidence,
            confidence: item.confidence,
            missingFlag: item.missing_flag,
          });
        }
      }

      // 4. Update Alignment Score
      if (typeof result.alignment_score === 'number') {
        await storage.updateCandidateScore(candidateId, result.alignment_score);
      }

      res.json({ message: "Analysis complete" });
    } catch (e) {
      console.error("AI Analysis Failed:", e);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === AI Evidence ===
  app.get(api.aiEvidence.getByCandidate.path, async (req, res) => {
    const items = await storage.getAiEvidenceByCandidate(Number(req.params.id));
    res.json(items);
  });

  // === Expert Evaluations ===
  app.post(api.expertEvaluations.create.path, async (req, res) => {
    try {
      const input = api.expertEvaluations.create.input.parse(req.body);
      // Calculate final score server-side if needed, but schema allows it to be passed or calculated
      // For now, simple storage
      const item = await storage.createExpertEvaluation(input);
      res.status(201).json(item);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors[0].message });
      throw e;
    }
  });

  app.get(api.expertEvaluations.getByCandidate.path, async (req, res) => {
    const items = await storage.getExpertEvaluationsByCandidate(Number(req.params.id));
    res.json(items);
  });

  // === Report Generation (Layer 6) ===
  app.post(api.expertEvaluations.generateReport.path, async (req, res) => {
    try {
      const candidateId = Number(req.params.id);
      const evaluations = await storage.getExpertEvaluationsByCandidate(candidateId);
      
      if (evaluations.length === 0) {
        return res.status(400).json({ message: "No expert evaluations found yet." });
      }

      // For MVP, just take the most recent evaluation or aggregate
      // Let's use the most recent one for the report
      const evaluation = evaluations[evaluations.length - 1];

      const prompt = `Generate a structured hiring recommendation report.
      
      EVALUATION DATA:
      Scores: ${JSON.stringify(evaluation.signalScores)}
      Justifications: ${JSON.stringify(evaluation.justifications)}
      Recommendation Tier: ${evaluation.recommendationTier}
      Risk Flags: ${JSON.stringify(evaluation.riskFlags)}

      OUTPUT FORMAT (JSON):
      {
        "overall_score": number,
        "strengths": ["string"],
        "risks": ["string"],
        "confidence": "string",
        "summary": "string"
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [{ role: "system", content: prompt }],
        response_format: { type: "json_object" },
      });

      const report = JSON.parse(response.choices[0].message.content || "{}");
      res.json(report);
    } catch (e) {
      console.error("Report Generation Failed:", e);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // === Seed Data ===
  const existingBlueprints = await storage.getRoleBlueprints();
  if (existingBlueprints.length === 0) {
    const blueprint = await storage.createRoleBlueprint({
      roleName: "Senior Backend Engineer",
      description: "Looking for a backend expert with Node.js and SQL experience.",
      signals: [
        { name: "API Design", description: "REST/GraphQL API design patterns", weight: 0.4, minimumScore: 3, critical: true },
        { name: "Database Optimization", description: "Indexing and query tuning", weight: 0.3, minimumScore: 3, critical: true },
        { name: "System Architecture", description: "Microservices vs Monolith", weight: 0.3, minimumScore: 2, critical: false }
      ],
      createdBy: "system"
    });

    await storage.createCandidate({
      firstName: "Alex",
      lastName: "Rivera",
      email: "alex@example.com",
      resumeText: "Experienced backend developer with 5 years in Node.js, Express, and PostgreSQL. Led the migration from monolithic architecture to microservices at TechCorp. Optimized database queries reducing latency by 40%.",
      structuredProjectData: [
        { title: "E-commerce API", description: "Built a high-scale API handling 10k RPS", techStack: ["Node.js", "Postgres", "Redis"], role: "Tech Lead" }
      ],
      scenarioAnswers: { "challenge": "Fixed a critical memory leak in production by profiling heap dumps." }
    });
  }

  return httpServer;
}
