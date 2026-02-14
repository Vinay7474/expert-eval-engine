import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertExpertEvaluation } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useCandidateEvaluations(candidateId: number) {
  return useQuery({
    queryKey: [api.expertEvaluations.getByCandidate.path, candidateId],
    queryFn: async () => {
      const url = buildUrl(api.expertEvaluations.getByCandidate.path, { id: candidateId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch evaluations");
      return api.expertEvaluations.getByCandidate.responses[200].parse(await res.json());
    },
    enabled: !!candidateId,
  });
}

export function useCreateEvaluation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertExpertEvaluation) => {
      const res = await fetch(api.expertEvaluations.create.path, {
        method: api.expertEvaluations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to submit evaluation");
      return api.expertEvaluations.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.expertEvaluations.getByCandidate.path, variables.candidateId] });
      toast({ title: "Success", description: "Evaluation submitted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useGenerateReport(candidateId: number) {
  return useMutation({
    mutationFn: async () => {
      const url = buildUrl(api.expertEvaluations.generateReport.path, { id: candidateId });
      const res = await fetch(url, {
        method: api.expertEvaluations.generateReport.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate report");
      return api.expertEvaluations.generateReport.responses[200].parse(await res.json());
    },
  });
}
