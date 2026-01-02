import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useAuth } from "@/lib/auth";
import type { Shipment, ShipmentEvent } from "@shared/schema";
import { z } from "zod";

export function useShipments() {
  const { user, token } = useAuth();
  return useQuery({
    queryKey: [api.shipments.list.path],
    queryFn: async () => {
      const res = await fetch(api.shipments.list.path, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch shipments");
      const data = await res.json();
      return data.shipments as Shipment[];
    },
    enabled: !!user && !!token,
  });
}

export function useTrackShipment(trackingId: string) {
  return useQuery({
    queryKey: [api.shipments.track.path, trackingId],
    queryFn: async () => {
      const url = buildUrl(api.shipments.track.path, { trackingId });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to track shipment");
      const data = await res.json();
      return data as { shipment: Shipment; events: ShipmentEvent[] };
    },
    enabled: !!trackingId && trackingId.length > 5,
    retry: false,
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.shipments.create.path, {
        method: api.shipments.create.method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create shipment");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.shipments.list.path] });
    },
  });
}
