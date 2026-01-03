import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  basePrice: integer("base_price").notNull(),
  priceMultiplier: decimal("price_multiplier", { precision: 10, scale: 2 }).notNull(),
  estimatedDays: integer("estimated_days").notNull(),
});

export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  trackingId: text("tracking_id").unique(),
  senderName: text("sender_name").notNull(),
  recipientName: text("recipient_name").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  weightKg: decimal("weight_kg", { precision: 10, scale: 2 }),
  status: text("status").notNull().default("Created"),
  createdById: varchar("created_by_id").references(() => users.id).notNull(),
  trackingFee: integer("tracking_fee").notNull().default(0),
  isPaid: boolean("is_paid").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const shipmentEvents = pgTable("shipment_events", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id, { onDelete: 'cascade' }).notNull(),
  status: text("status").notNull(),
  location: text("location").notNull(),
  note: text("note"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const registerSchema = createInsertSchema(users).pick({
  name: true,
  email: true,
}).extend({
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const createShipmentSchema = createInsertSchema(shipments).pick({
  senderName: true,
  recipientName: true,
  origin: true,
  destination: true,
}).extend({
  weightKg: z.coerce.number().optional(),
});

export const addEventSchema = createInsertSchema(shipmentEvents).pick({
  status: true,
  location: true,
  note: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = typeof shipments.$inferInsert;
export type ShipmentEvent = typeof shipmentEvents.$inferSelect;
export type InsertShipmentEvent = typeof shipmentEvents.$inferInsert;
export type Service = typeof services.$inferSelect;
export type InsertService = typeof services.$inferInsert;
