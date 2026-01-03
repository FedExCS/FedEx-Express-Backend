import { db } from "./db";
import {
  users, shipments, shipmentEvents, services,
  type User, type InsertUser,
  type Shipment, type InsertShipment,
  type ShipmentEvent, type InsertShipmentEvent,
  type Service, type InsertService
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserAdminStatus(id: string, isAdmin: boolean): Promise<User | undefined>;

  // Services
  getAllServices(): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: any): Promise<Service>; 

  // Shipments
  createShipment(shipment: any): Promise<Shipment>;
  getShipmentByTrackingId(trackingId: string): Promise<Shipment | undefined>;
  getShipmentsByUserId(userId: string): Promise<Shipment[]>;
  getAllShipments(): Promise<Shipment[]>;
  updateShipmentStatus(trackingId: string, status: string): Promise<Shipment | undefined>;
  deleteShipment(id: string): Promise<boolean>;

  // Events
  createShipmentEvent(event: any): Promise<ShipmentEvent>;
  getShipmentEvents(shipmentId: number): Promise<ShipmentEvent[]>;

  updateShipmentPaymentStatus(trackingId: string, isPaid: boolean): Promise<Shipment>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: any): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUserAdminStatus(id: string, isAdmin: boolean): Promise<User | undefined> {
    const [user] = await db.update(users).set({ isAdmin }).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllServices(): Promise<Service[]> {
    return await db.select().from(services);
  }

  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(insertService: any): Promise<Service> {
    const [service] = await db.insert(services).values(insertService).returning();
    return service;
  }

  async createShipment(insertShipment: any): Promise<Shipment> {
    const [shipment] = await db.insert(shipments).values(insertShipment).returning();
    return shipment;
  }

  async getShipmentByTrackingId(trackingId: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.trackingId, trackingId));
    return shipment;
  }

  async getShipmentsByUserId(userId: string): Promise<Shipment[]> {
    return await db.select().from(shipments).where(eq(shipments.createdById, userId)).orderBy(desc(shipments.createdAt));
  }

  async getAllShipments(): Promise<Shipment[]> {
    return await db.select().from(shipments).orderBy(desc(shipments.createdAt));
  }

  async updateShipmentStatus(trackingId: string, status: string): Promise<Shipment | undefined> {
    const [shipment] = await db.update(shipments).set({ status }).where(eq(shipments.trackingId, trackingId)).returning();
    return shipment;
  }

  async deleteShipment(id: string): Promise<boolean> {
    const result = await db.delete(shipments).where(eq(shipments.id, parseInt(id))).returning();
    return result.length > 0;
  }

  async createShipmentEvent(insertEvent: any): Promise<ShipmentEvent> {
    const [event] = await db.insert(shipmentEvents).values(insertEvent).returning();
    return event;
  }

  async getShipmentEvents(shipmentId: number): Promise<ShipmentEvent[]> {
    return await db.select().from(shipmentEvents).where(eq(shipmentEvents.shipmentId, shipmentId)).orderBy(desc(shipmentEvents.timestamp));
  }
  async updateShipmentPaymentStatus(trackingId: string, isPaid: boolean): Promise<Shipment> {
    const [shipment] = await db
      .update(shipments)
      .set({ isPaid })
      .where(eq(shipments.trackingId, trackingId))
      .returning();
    if (!shipment) throw new Error("Shipment not found");
    return shipment;
  }
}

export const storage = new DatabaseStorage();
