import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import session from "express-session";
import { signupSchema, loginSchema, onboardingSchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

const hashPassword = (password: string): string => {
  return crypto.createHash("sha256").update(password).digest("hex");
};

const comparePassword = (password: string, hash: string): boolean => {
  const hashedInput = crypto.createHash("sha256").update(password).digest("hex");
  return hashedInput === hash;
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "herstrength-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    })
  );

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = signupSchema.parse(req.body);
      
      const existing = await storage.getUserByEmail(data.email);
      if (existing) {
        return res.status(400).json({ message: "Email already in use" });
      }

      const hashedPassword = hashPassword(data.password);
      const user = await storage.createUser({
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
      });

      req.session.userId = user.id;

      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(data.email);
      if (!user || !comparePassword(data.password, user.password)) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      req.session.userId = user.id;

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    next();
  };

  app.post("/api/user/onboarding", requireAuth, async (req, res) => {
    try {
      const data = onboardingSchema.parse(req.body);
      const userId = req.session.userId!;

      const existing = await storage.getCycleData(userId);
      if (existing) {
        const updated = await storage.updateCycleData(userId, {
          age: data.age,
          lastPeriodStart: data.lastPeriodStart,
          cycleLength: data.cycleLength,
          periodDuration: data.periodDuration,
          goals: data.goals,
          onboardingComplete: 1,
        });
        return res.json(updated);
      }

      const cycleData = await storage.createCycleData({
        userId,
        age: data.age,
        lastPeriodStart: data.lastPeriodStart,
        cycleLength: data.cycleLength,
        periodDuration: data.periodDuration,
        goals: data.goals,
        onboardingComplete: 1,
      });

      res.status(201).json(cycleData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/user/cycle", requireAuth, async (req, res) => {
    const userId = req.session.userId!;
    let cycleData = await storage.getCycleData(userId);

    if (!cycleData) {
      cycleData = await storage.createCycleData({
        userId,
        age: null,
        lastPeriodStart: null,
        cycleLength: 28,
        periodDuration: 5,
        goals: null,
        onboardingComplete: null,
      });
    }

    res.json(cycleData);
  });

  const updateProfileSchema = z.object({
    cycleLength: z.number().min(21).max(45).optional(),
    periodDuration: z.number().min(2).max(10).optional(),
  });

  app.put("/api/user/profile", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const data = updateProfileSchema.parse(req.body);

      let cycleData = await storage.getCycleData(userId);
      
      if (!cycleData) {
        cycleData = await storage.createCycleData({
          userId,
          age: null,
          lastPeriodStart: null,
          cycleLength: data.cycleLength || 28,
          periodDuration: data.periodDuration || 5,
          goals: null,
          onboardingComplete: null,
        });
      } else {
        cycleData = await storage.updateCycleData(userId, {
          cycleLength: data.cycleLength,
          periodDuration: data.periodDuration,
        }) || cycleData;
      }

      res.json(cycleData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/logs", requireAuth, async (req, res) => {
    const userId = req.session.userId!;
    const type = req.query.type as string | undefined;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    let logs = await storage.getLogEntries(userId, type);

    if (startDate) {
      logs = logs.filter((log) => new Date(log.date) >= startDate);
    }
    if (endDate) {
      logs = logs.filter((log) => new Date(log.date) <= endDate);
    }

    res.json(logs);
  });

  const createLogSchema = z.object({
    date: z.string().or(z.date()),
    type: z.enum(["period", "symptom", "workout"]),
    data: z.record(z.any()),
  });

  app.post("/api/logs", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const validatedData = createLogSchema.parse(req.body);

      const logEntry = await storage.createLogEntry({
        userId,
        date: new Date(validatedData.date),
        type: validatedData.type,
        data: validatedData.data,
      });

      if (validatedData.type === "period" && logEntry) {
        await storage.updateCycleData(userId, {
          lastPeriodStart: new Date(validatedData.date),
        });
      }

      res.status(201).json(logEntry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const updateLogSchema = z.object({
    date: z.string().or(z.date()).optional(),
    type: z.enum(["period", "symptom", "workout"]).optional(),
    data: z.record(z.any()).optional(),
  });

  app.put("/api/logs/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.session.userId!;
      const validatedData = updateLogSchema.parse(req.body);

      const existing = await storage.getLogEntry(id);
      if (!existing || existing.userId !== userId) {
        return res.status(404).json({ message: "Log entry not found" });
      }

      const updated = await storage.updateLogEntry(id, {
        date: validatedData.date ? new Date(validatedData.date) : undefined,
        type: validatedData.type,
        data: validatedData.data,
      });

      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/logs/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.session.userId!;

      const existing = await storage.getLogEntry(id);
      if (!existing || existing.userId !== userId) {
        return res.status(404).json({ message: "Log entry not found" });
      }

      const deleted = await storage.deleteLogEntry(id);
      if (!deleted) {
        return res.status(500).json({ message: "Failed to delete log entry" });
      }

      res.json({ message: "Log entry deleted" });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
