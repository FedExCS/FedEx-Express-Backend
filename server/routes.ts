import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./replit_integrations/auth";
import { InsertShipment } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);

  // Services
  app.get(api.services.list.path, async (req, res) => {
    const services = await storage.getServices();
    res.json(services);
  });

  // Shipments
  app.post(api.shipments.create.path, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const input = api.shipments.create.input.parse(req.body);
      
      // Calculate price based on service and weight
      const service = await storage.getService(input.serviceId);
      if (!service) {
        return res.status(400).json({ message: "Invalid service ID" });
      }

      const price = service.basePrice + (Number(service.priceMultiplier) * input.weight);
      
      // Generate tracking number
      const trackingNumber = "FEDEX-" + Math.random().toString(36).substring(2, 10).toUpperCase();

      // User ID from Replit Auth claims
      const userId = (req.user as any).claims.sub;

      const shipmentData: InsertShipment = {
        ...input,
        userId: userId,
        trackingNumber,
        price: Math.round(price),
        status: "pending",
        paymentStatus: "paid", // Mocking payment for now as 'paid'
        stripePaymentIntentId: "mock_pi_" + Math.random().toString(36).substring(7),
      };

      const shipment = await storage.createShipment(shipmentData);
      res.status(201).json(shipment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.get(api.shipments.list.path, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const userId = (req.user as any).claims.sub;
    const shipments = await storage.getShipmentsByUser(userId);
    res.json(shipments);
  });

  app.get(api.shipments.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    const shipment = await storage.getShipment(id);
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    // Only allow owner to view details
    const userId = req.isAuthenticated() ? (req.user as any).claims.sub : null;
    if (!userId || userId !== shipment.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.json(shipment);
  });

  app.get(api.shipments.track.path, async (req, res) => {
    const trackingNumber = req.params.trackingNumber;
    const shipment = await storage.getShipmentByTracking(trackingNumber);
    
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }
    
    // Publicly accessible
    res.json(shipment);
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const services = await storage.getServices();
  if (services.length === 0) {
    console.log("Seeding services...");
    await storage.createService({
      name: "Express Saver",
      description: "Delivery by end of day, 3 business days.",
      basePrice: 1000, // $10.00
      priceMultiplier: "0.50", // $0.50 per gram/unit
      estimatedDays: 3
    });
    await storage.createService({
      name: "Standard Overnight",
      description: "Next-business-day delivery by 3 p.m.",
      basePrice: 2500, // $25.00
      priceMultiplier: "1.20",
      estimatedDays: 1
    });
    await storage.createService({
      name: "International Priority",
      description: "Time-definite delivery to 220+ countries.",
      basePrice: 5000, // $50.00
      priceMultiplier: "2.50",
      estimatedDays: 5
    });
  }
}
