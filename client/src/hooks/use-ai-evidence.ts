import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useAiEvidence(candidateId: number) {
  return useQuery({
    queryKey: [api.aiEvidence.getByCandidate.path, candidateId],
    queryFn: async () => {
      const url = buildUrl(api.aiEvidence.getByCandidate.path, { id: candidateId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return [];
      if (!res.ok) throw new Error("Failed to fetch AI evidence");
      return api.aiEvidence.getByCandidate.responses[200].parse(await res.json());
    },
    enabled: !!candidateId,
  });
}
