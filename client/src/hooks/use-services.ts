import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { Service } from "@shared/schema";

export function useServices() {
  return useQuery({
    queryKey: [api.services.list.path],
    queryFn: async () => {
      const res = await fetch(api.services.list.path);
      if (!res.ok) throw new Error("Failed to fetch services");
      return await res.json() as Service[];
    },
  });
}
