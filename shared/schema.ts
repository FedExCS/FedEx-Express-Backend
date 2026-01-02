import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  basePrice: integer("base_price").notNull(), // In cents
  priceMultiplier: decimal("price_multiplier").notNull(), // Per unit weight
  estimatedDays: integer("estimated_days").notNull(),
});

export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  trackingNumber: text("tracking_number").notNull().unique(),
  userId: varchar("user_id").references(() => users.id),
  serviceId: integer("service_id").references(() => services.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, in_transit, delivered
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  weight: integer("weight").notNull(), // in grams or oz
  price: integer("price").notNull(), // Total price in cents
  paymentStatus: text("payment_status").default("unpaid"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertShipmentSchema = createInsertSchema(shipments).omit({ 
  id: true, 
  trackingNumber: true, 
  createdAt: true, 
  paymentStatus: true,
  stripePaymentIntentId: true 
});

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;

export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
