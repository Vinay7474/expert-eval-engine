import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertRoleBlueprint } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useRoleBlueprints() {
  return useQuery({
    queryKey: [api.roleBlueprints.list.path],
    queryFn: async () => {
      const res = await fetch(api.roleBlueprints.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch role blueprints");
      return api.roleBlueprints.list.responses[200].parse(await res.json());
    },
  });
}

export function useRoleBlueprint(id: number) {
  return useQuery({
    queryKey: [api.roleBlueprints.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.roleBlueprints.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch role blueprint");
      return api.roleBlueprints.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateRoleBlueprint() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertRoleBlueprint) => {
      const res = await fetch(api.roleBlueprints.create.path, {
        method: api.roleBlueprints.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create role blueprint");
      }
      return api.roleBlueprints.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.roleBlueprints.list.path] });
      toast({ title: "Success", description: "Role blueprint created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
