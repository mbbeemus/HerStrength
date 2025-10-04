import {
  type User,
  type InsertUser,
  type CycleData,
  type InsertCycleData,
  type LogEntry,
  type InsertLogEntry,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getCycleData(userId: string): Promise<CycleData | undefined>;
  createCycleData(data: InsertCycleData): Promise<CycleData>;
  updateCycleData(userId: string, data: Partial<InsertCycleData>): Promise<CycleData | undefined>;
  
  getLogEntries(userId: string, type?: string): Promise<LogEntry[]>;
  getLogEntry(id: string): Promise<LogEntry | undefined>;
  createLogEntry(entry: InsertLogEntry): Promise<LogEntry>;
  updateLogEntry(id: string, data: Partial<InsertLogEntry>): Promise<LogEntry | undefined>;
  deleteLogEntry(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cycleData: Map<string, CycleData>;
  private logEntries: Map<string, LogEntry>;

  constructor() {
    this.users = new Map();
    this.cycleData = new Map();
    this.logEntries = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      email: insertUser.email,
      password: insertUser.password,
      firstName: insertUser.firstName ?? null,
      lastName: insertUser.lastName ?? null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getCycleData(userId: string): Promise<CycleData | undefined> {
    return Array.from(this.cycleData.values()).find(
      (data) => data.userId === userId,
    );
  }

  async createCycleData(insertData: InsertCycleData): Promise<CycleData> {
    const id = randomUUID();
    const data: CycleData = {
      id,
      userId: insertData.userId,
      age: insertData.age ?? null,
      lastPeriodStart: insertData.lastPeriodStart ?? null,
      cycleLength: insertData.cycleLength ?? null,
      periodDuration: insertData.periodDuration ?? null,
      goals: (insertData.goals ? Array.isArray(insertData.goals) ? insertData.goals : null : null) as string[] | null,
      onboardingComplete: insertData.onboardingComplete ?? null,
      updatedAt: new Date(),
    };
    this.cycleData.set(id, data);
    return data;
  }

  async updateCycleData(
    userId: string,
    updateData: Partial<InsertCycleData>,
  ): Promise<CycleData | undefined> {
    const existing = await this.getCycleData(userId);
    if (!existing) return undefined;

    const sanitized = Object.fromEntries(
      Object.entries(updateData).filter(([_, v]) => v !== undefined)
    );

    const updated: CycleData = {
      ...existing,
      ...sanitized,
      goals: sanitized.goals ? (Array.isArray(sanitized.goals) ? sanitized.goals : existing.goals) as string[] | null : existing.goals,
      updatedAt: new Date(),
    };
    this.cycleData.set(existing.id, updated);
    return updated;
  }

  async getLogEntries(userId: string, type?: string): Promise<LogEntry[]> {
    const entries = Array.from(this.logEntries.values())
      .filter((entry) => entry.userId === userId)
      .filter((entry) => !type || entry.type === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return entries;
  }

  async getLogEntry(id: string): Promise<LogEntry | undefined> {
    return this.logEntries.get(id);
  }

  async createLogEntry(insertEntry: InsertLogEntry): Promise<LogEntry> {
    const id = randomUUID();
    const entry: LogEntry = {
      ...insertEntry,
      id,
      createdAt: new Date(),
    };
    this.logEntries.set(id, entry);
    return entry;
  }

  async updateLogEntry(
    id: string,
    updateData: Partial<InsertLogEntry>,
  ): Promise<LogEntry | undefined> {
    const existing = this.logEntries.get(id);
    if (!existing) return undefined;

    const sanitized = Object.fromEntries(
      Object.entries(updateData).filter(([_, v]) => v !== undefined)
    );

    const updated: LogEntry = {
      ...existing,
      ...sanitized,
    };
    this.logEntries.set(id, updated);
    return updated;
  }

  async deleteLogEntry(id: string): Promise<boolean> {
    return this.logEntries.delete(id);
  }
}

export const storage = new MemStorage();
