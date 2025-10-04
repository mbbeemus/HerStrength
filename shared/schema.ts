import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cycleData = pgTable("cycle_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  age: text("age"),
  lastPeriodStart: timestamp("last_period_start"),
  cycleLength: integer("cycle_length").default(28),
  periodDuration: integer("period_duration").default(5),
  goals: jsonb("goals").$type<string[]>().default([]),
  onboardingComplete: integer("onboarding_complete").default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const logEntries = pgTable("log_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  type: text("type").notNull(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCycleDataSchema = createInsertSchema(cycleData).omit({
  id: true,
  updatedAt: true,
});

export const insertLogEntrySchema = createInsertSchema(logEntries).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type CycleData = typeof cycleData.$inferSelect;
export type InsertCycleData = z.infer<typeof insertCycleDataSchema>;
export type LogEntry = typeof logEntries.$inferSelect;
export type InsertLogEntry = z.infer<typeof insertLogEntrySchema>;

export const signupSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  age: z.string(),
  lastPeriodStart: z.date(),
  cycleLength: z.number().min(21).max(45),
  periodDuration: z.number().min(2).max(10),
  goals: z.array(z.string()).min(1, "Please select at least one goal"),
});

export const periodLogSchema = z.object({
  date: z.date(),
});

export const symptomLogSchema = z.object({
  date: z.date(),
  painLevel: z.number().min(1).max(5),
  energyLevel: z.enum(["low", "moderate", "high", "limitless"]),
  mood: z.number().min(1).max(5),
  sleep: z.number().min(1).max(5),
  symptoms: z.array(z.string()),
});

export const workoutLogSchema = z.object({
  date: z.date(),
  activityType: z.enum(["strength", "hiit", "endurance", "yoga", "rest"]),
  bodyParts: z.array(z.string()).optional(),
  rpe: z.number().min(1).max(10),
  duration: z.number().min(1),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type PeriodLogInput = z.infer<typeof periodLogSchema>;
export type SymptomLogInput = z.infer<typeof symptomLogSchema>;
export type WorkoutLogInput = z.infer<typeof workoutLogSchema>;
