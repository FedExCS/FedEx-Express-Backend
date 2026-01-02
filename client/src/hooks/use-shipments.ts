import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertShipment } from "@shared/routes";

export function useShipments() {
  return useQuery({
    queryKey: [api.shipments.list.path],
    queryFn: async () => {
      const res = await fetch(api.shipments.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch shipments");
      return api.shipments.list.responses[200].parse(await res.json());
    },
  });
}

export function useShipment(id: number) {
  return useQuery({
    queryKey: [api.shipments.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.shipments.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch shipment");
      return api.shipments.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useTrackShipment(trackingNumber: string) {
  return useQuery({
    queryKey: [api.shipments.track.path, trackingNumber],
    queryFn: async () => {
      const url = buildUrl(api.shipments.track.path, { trackingNumber });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to track shipment");
      return api.shipments.track.responses[200].parse(await res.json());
    },
    enabled: !!trackingNumber && trackingNumber.length > 5,
    retry: false,
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertShipment) => {
      const res = await fetch(api.shipments.create.path, {
        method: api.shipments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create shipment");
      return api.shipments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.shipments.list.path] });
    },
  });
}
