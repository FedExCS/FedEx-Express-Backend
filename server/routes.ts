import type { Express, Request } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { 
  hashPassword, 
  comparePassword, 
  generateToken, 
  authMiddleware,
  adminMiddleware,
  generateTrackingId,
  type AuthenticatedRequest 
} from "./auth";
import { registerSchema, loginSchema, createShipmentSchema, addEventSchema } from "@shared/schema";
import { api } from "@shared/routes";

import archiver from "archiver";
import path from "path";
import fs from "fs";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.auth.me.path, authMiddleware as any, (req: any, res) => {
    const user = req.user;
    if (!user) return res.status(401).json(null);
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    });
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
        return;
      }

      const { name, email, password } = parsed.data;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        res.status(400).json({ error: "Email already registered" });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await storage.createUser({ name, email, passwordHash });
      const token = generateToken(user.id);

      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin || false }
      });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
        return;
      }

      const { email, password } = parsed.data;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        res.status(400).json({ error: "Invalid email or password" });
        return;
      }

      const validPassword = await comparePassword(password, user.passwordHash);
      if (!validPassword) {
        res.status(400).json({ error: "Invalid email or password" });
        return;
      }

      const token = generateToken(user.id);

      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin || false }
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get(api.services.list.path, async (req, res) => {
    const services = [
      {
        id: 1,
        title: "Express Shipping",
        description: "Next-day delivery for urgent shipments.",
        price: 9855, // $98.55
        features: ["Next-day guarantee", "Priority handling"]
      },
      {
        id: 2,
        title: "Global Network",
        description: "Reliable international delivery to 220+ countries.",
        price: 15855, // $158.55
        features: ["Global coverage", "Customs clearance"]
      },
      {
        id: 3,
        title: "Secure & Reliable",
        description: "Standard shipping with enhanced security.",
        price: 19855, // $198.55
        features: ["Secure handling", "Insurance included"]
      }
    ];
    res.json(services);
  });

  app.post(api.shipments.create.path, authMiddleware as any, async (req: any, res) => {
    try {
      const parsed = createShipmentSchema.safeParse(req.body);
      
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
        return;
      }

      const { senderName, recipientName, origin, destination, weightKg } = parsed.data;
      
      const shipment = await storage.createShipment({
        trackingId: null,
        senderName,
        recipientName,
        origin,
        destination,
        weightKg: weightKg || null,
        status: "Pending Payment",
        createdById: req.user!.id,
        trackingFee: 500, // $5.00 flat fee for now
        isPaid: false
      });

      await storage.createShipmentEvent({
        shipmentId: shipment.id,
        status: "Created",
        location: origin,
        note: "Shipment created and ready for pickup"
      });

      res.json({ shipment });
    } catch (err) {
      console.error("Create shipment error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get(api.shipments.list.path, authMiddleware as any, async (req: any, res) => {
    try {
      const shipments = await storage.getShipmentsByUserId(req.user!.id);
      res.json({ shipments });
    } catch (err) {
      console.error("Get shipments error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get(api.shipments.track.path, async (req, res) => {
    try {
      const { trackingId } = req.params;
      
      const shipment = await storage.getShipmentByTrackingId(trackingId);
      if (!shipment) {
        res.status(404).json({ error: "Shipment not found" });
        return;
      }

      const events = await storage.getShipmentEvents(shipment.id);

      res.json({ shipment, events });
    } catch (err) {
      console.error("Track shipment error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.post(api.shipments.addEvent.path, authMiddleware as any, async (req: any, res) => {
    try {
      const { trackingId } = req.params;
      const parsed = addEventSchema.safeParse(req.body);
      
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid input" });
        return;
      }

      const { status, location, note } = parsed.data;

      const shipment = await storage.getShipmentByTrackingId(trackingId);
      if (!shipment) {
        res.status(404).json({ error: "Shipment not found" });
        return;
      }

      const event = await storage.createShipmentEvent({
        shipmentId: shipment.id,
        status,
        location,
        note: note || null
      });

      const updatedShipment = await storage.updateShipmentStatus(trackingId, status);

      res.json({ shipment: updatedShipment, event });
    } catch (err) {
      console.error("Add event error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Webhook for third-party payment processing (placeholder)
  app.post("/api/webhooks/payment", async (req, res) => {
    try {
      const { client_reference_id, status } = req.body;
      if (status === "complete" && client_reference_id) {
        await storage.updateShipmentPaymentStatus(client_reference_id, true);
        // Also update status to "Paid" or "Created" if it was "Pending Payment"
        const shipment = await storage.getShipmentByTrackingId(client_reference_id);
        if (shipment && shipment.status === "Pending Payment") {
          await storage.updateShipmentStatus(client_reference_id, "Shipment Confirmed");
        }
      }
      res.json({ received: true });
    } catch (err) {
      console.error("Payment webhook error:", err);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  app.get(api.admin.users.path, adminMiddleware as any, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json({ users });
    } catch (err) {
      console.error("Get all users error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  app.get(api.admin.shipments.path, adminMiddleware as any, async (req: any, res) => {
    try {
      const shipments = await storage.getAllShipments();
      res.json({ shipments });
    } catch (err) {
      console.error("Get all shipments error:", err);
      res.status(500).json({ error: "Server error" });
    }
  });

  // Integrated AI Assistant
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      const response = await fetch(`${process.env.AI_INTEGRATIONS_OPENAI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.AI_INTEGRATIONS_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "You are a helpful customer support assistant for FedExpress, a global shipping and logistics company. You help users with tracking, pricing, and general inquiries." },
            { role: "user", content: message }
          ]
        })
      });

      const data = await response.json();
      const reply = data.choices[0]?.message?.content || "I'm sorry, I couldn't process your request.";
      res.json({ reply });
    } catch (error) {
      console.error("AI Assistant Route Error:", error);
      res.status(500).json({ error: "Failed to connect to AI assistant" });
    }
  });

  app.get("/api/download-source", adminMiddleware as any, (req, res) => {
    const archive = archiver("zip", { zlib: { level: 9 } });
    res.attachment("fedexpress-source.zip");

    archive.pipe(res);
    
    const rootDir = process.cwd();
    
    // Add essential files and directories
    archive.directory(path.join(rootDir, "client"), "client");
    archive.directory(path.join(rootDir, "server"), "server");
    archive.directory(path.join(rootDir, "shared"), "shared");
    
    const filesToInclude = [
      "package.json",
      "tsconfig.json",
      "vite.config.ts",
      "tailwind.config.ts",
      "postcss.config.js",
      "index.css",
      "theme.json"
    ];

    filesToInclude.forEach(file => {
      const filePath = path.join(rootDir, file);
      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: file });
      }
    });

    archive.finalize();
  });

  return httpServer;
}
