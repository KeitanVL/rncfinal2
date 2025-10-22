import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertRncSchema, 
  loginSchema, 
  insertDepartmentSchema,
  insertSeveritySchema,
  insertStatusSchema,
  insertReasonSchema,
  type User 
} from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import passport from "passport";
import { Strategy as MicrosoftStrategy } from "passport-microsoft";
import session from "express-session";
import cookieParser from "cookie-parser";
import { notifyRncAssignment, notifyEfficacyEvaluation } from "./notifications";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const MICROSOFT_CLIENT_ID = process.env.MICROSOFT_CLIENT_ID;
const MICROSOFT_CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET;

// Configure Microsoft Strategy only if credentials are available
if (MICROSOFT_CLIENT_ID && MICROSOFT_CLIENT_SECRET) {
  passport.use(new MicrosoftStrategy({
      clientID: MICROSOFT_CLIENT_ID,
      clientSecret: MICROSOFT_CLIENT_SECRET,
      callbackURL: "/api/auth/microsoft/callback",
      scope: ['user.read']
    },
  async function(accessToken: string, refreshToken: string, profile: any, done: any) {
    try {
      // Check if user already exists
      let user = await storage.getUserByEmail(profile.emails[0].value);
      
      if (!user) {
        // Create new user from Microsoft profile
        const newUser = {
          name: profile.displayName,
          email: profile.emails[0].value,
          username: profile.emails[0].value,
          password: "", // No password for OAuth users
          role: "user" as const,
          department: "TI",
          isActive: true
        };
        
        const userId = await storage.createUser(newUser);
        user = await storage.getUser(userId);
      }
      
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
  ));
}

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Auth middleware

const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const cookieToken = req.cookies?.token;
  const authHeader = req.headers.authorization;
  const headerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
  
  const token = headerToken || cookieToken;
  
  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Configure express session and passport
  app.use(cookieParser());
  app.use(session({
    secret: JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true in production with HTTPS
  }));
  
  app.use(passport.initialize());
  app.use(passport.session());

  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Credenciais inválidas" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Credenciais inválidas" });
      }

      await storage.updateUserLastAccess(user.id);

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.cookie("token", token, {
        httpOnly: false,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Microsoft OAuth routes
  app.get("/api/auth/microsoft", passport.authenticate("microsoft", { scope: ["user.read"] }));

  app.get("/api/auth/microsoft/callback",
    passport.authenticate("microsoft", { failureRedirect: "/login" }),
    async (req, res) => {
      // Successful authentication
      const user = req.user as any;
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      res.cookie("token", token, {
        httpOnly: false,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      
      // Redirect to dashboard
      res.redirect("/dashboard");
    }
  );

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out" });
  });

  app.get("/api/auth/me", authenticateToken, (req, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    const { password, ...userWithoutPassword } = req.user as any;
    res.json({ user: userWithoutPassword });
  });

  // User routes
  app.get("/api/users", authenticateToken, async (req, res) => {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      const users = await storage.getAllUsers();
      
      // Filter by active status if needed
      const filteredUsers = includeInactive 
        ? users 
        : users.filter(user => user.isActive !== false);
      
      const usersWithoutPasswords = filteredUsers.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/users", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const userData = insertUserSchema.parse(req.body);
      const userId = await storage.createUser(userData);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(500).json({ message: "Failed to create user" });
      }
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.put("/api/users/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || ((req.user as any).role !== "admin" && (req.user as any).id !== req.params.id)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const userData = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(req.params.id, userData);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  // RNC routes
  app.get("/api/rncs", authenticateToken, async (req, res) => {
    try {
      let rncs = await storage.getAllRncs();
      
      // Se não for admin, filtrar apenas RNCs do usuário
      if (req.user && (req.user as any).role !== "admin") {
        const userId = (req.user as any).id;
        rncs = rncs.filter(rnc => 
          rnc.createdBy === userId || 
          rnc.assignedTo === userId || 
          rnc.requester === userId
        );
      }
      
      // Filter by status if provided
      if (req.query.status && req.query.status !== "all") {
        rncs = rncs.filter(rnc => rnc.status === req.query.status);
      }
      
      // Filter by department if provided
      if (req.query.department && req.query.department !== "all") {
        rncs = rncs.filter(rnc => rnc.department === req.query.department);
      }

      // Filter by workflow status if provided
      if (req.query.workflowStatus && req.query.workflowStatus !== "all") {
        rncs = rncs.filter(rnc => rnc.workflowStatus === req.query.workflowStatus);
      }
      
      res.json(rncs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch RNCs" });
    }
  });

  app.get("/api/rncs/:id", authenticateToken, async (req, res) => {
    try {
      const rnc = await storage.getRnc(req.params.id);
      if (!rnc) {
        return res.status(404).json({ message: "RNC not found" });
      }
      res.json(rnc);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch RNC" });
    }
  });

  app.post("/api/rncs", authenticateToken, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const rncData = insertRncSchema.parse({
        ...req.body,
        createdBy: (req.user as any).id
      });
      const rnc = await storage.createRnc(rncData);
      res.status(201).json(rnc);
    } catch (error) {
      res.status(400).json({ message: "Invalid RNC data" });
    }
  });

  app.put("/api/rncs/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      const rncData = insertRncSchema.partial().parse(req.body);
      const rnc = await storage.updateRnc(req.params.id, rncData);
      
      if (!rnc) {
        return res.status(404).json({ message: "RNC not found" });
      }
      
      res.json(rnc);
    } catch (error) {
      console.error("Error updating RNC:", error);
      res.status(400).json({ message: "Invalid RNC data", error: error.message });
    }
  });

  app.delete("/api/rncs/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const deleted = await storage.deleteRnc(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "RNC not found" });
      }

      res.json({ message: "RNC deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete RNC" });
    }
  });

  // Workflow routes
  app.post("/api/rncs/:id/approve", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { severity, deadlineDate, observacoes } = req.body;
      
      if (!severity || !deadlineDate) {
        return res.status(400).json({ message: "Severity and deadline are required" });
      }

      const rnc = await storage.getRncById(req.params.id);
      if (!rnc) {
        return res.status(404).json({ message: "RNC not found" });
      }

      const updatedRnc = await storage.updateRnc(req.params.id, {
        severity,
        workflowStatus: 'em_plano_acao',
        approverId: req.user.id,
        approvalDate: new Date(),
        deadlineDate: new Date(deadlineDate),
      });

      // Enviar notificação para o usuário assignado
      if (rnc.assignedTo) {
        const assignedUser = await storage.getUserById(rnc.assignedTo);
        if (assignedUser) {
          await notifyRncAssignment(
            assignedUser.email,
            assignedUser.name,
            rnc.id,
            rnc.title,
            new Date(deadlineDate)
          );
        }
      }

      res.json(updatedRnc);
    } catch (error) {
      console.error("Error approving RNC:", error);
      res.status(500).json({ message: "Failed to approve RNC" });
    }
  });

  app.post("/api/rncs/:id/reject", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { reason } = req.body;
      if (!reason) {
        return res.status(400).json({ message: "Rejection reason is required" });
      }

      const updatedRnc = await storage.updateRnc(req.params.id, {
        workflowStatus: 'aguardando_aprovacao',
        status: 'aberta',
      });

      if (!updatedRnc) {
        return res.status(404).json({ message: "RNC not found" });
      }

      res.json(updatedRnc);
    } catch (error) {
      console.error("Error rejecting RNC:", error);
      res.status(500).json({ message: "Failed to reject RNC" });
    }
  });

  app.post("/api/rncs/:id/respond", authenticateToken, async (req, res) => {
    try {
      const rnc = await storage.getRncById(req.params.id);
      if (!rnc) {
        return res.status(404).json({ message: "RNC not found" });
      }

      // Verificar se o usuário é o assignado ou admin
      if (rnc.assignedTo !== req.user?.id && (req.user as any)?.role !== "admin") {
        return res.status(403).json({ message: "Only assigned user can respond to this RNC" });
      }

      const updatedRnc = await storage.updateRnc(req.params.id, {
        ...req.body,
        workflowStatus: 'aguardando_avaliacao',
        responseDate: new Date(),
      });

      // Enviar notificação para o solicitante
      if (rnc.requester) {
        const requester = await storage.getUserById(rnc.requester);
        if (requester) {
          await notifyEfficacyEvaluation(
            requester.email,
            requester.name,
            rnc.id,
            rnc.title
          );
        }
      }

      res.json(updatedRnc);
    } catch (error) {
      console.error("Error responding to RNC:", error);
      res.status(500).json({ message: "Failed to respond to RNC" });
    }
  });

  app.post("/api/rncs/:id/evaluate", authenticateToken, async (req, res) => {
    try {
      const rnc = await storage.getRncById(req.params.id);
      if (!rnc) {
        return res.status(404).json({ message: "RNC not found" });
      }

      // Verificar se o usuário é o solicitante ou admin
      if (rnc.requester !== req.user?.id && (req.user as any)?.role !== "admin") {
        return res.status(403).json({ message: "Only requester can evaluate this RNC" });
      }

      const { efficacyResult } = req.body;
      if (!efficacyResult) {
        return res.status(400).json({ message: "Efficacy result is required" });
      }

      const updatedRnc = await storage.updateRnc(req.params.id, {
        workflowStatus: 'concluida',
        efficacyEvaluated: true,
        efficacyEvaluationDate: new Date(),
        efficacyResult: efficacyResult,
        status: 'fechada',
      });

      res.json(updatedRnc);
    } catch (error) {
      console.error("Error evaluating RNC:", error);
      res.status(500).json({ message: "Failed to evaluate RNC" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      let rncs = await storage.getAllRncs();
      
      // Se não for admin, filtrar apenas RNCs do usuário
      if (req.user && (req.user as any).role !== "admin") {
        const userId = (req.user as any).id;
        rncs = rncs.filter(rnc => 
          rnc.createdBy === userId || 
          rnc.assignedTo === userId || 
          rnc.requester === userId
        );
      }

      // Calcular RNCs em atraso
      const now = new Date();
      const overdueRncs = rncs.filter(r => 
        r.deadlineDate && 
        new Date(r.deadlineDate) < now && 
        r.workflowStatus !== 'concluida'
      );

      // Marcar RNCs em atraso
      for (const rnc of overdueRncs) {
        await storage.updateRnc(rnc.id, {
          workflowStatus: 'em_atraso'
        });
      }

      // Recarregar RNCs após atualização
      rncs = await storage.getAllRncs();
      if (req.user && (req.user as any).role !== "admin") {
        const userId = (req.user as any).id;
        rncs = rncs.filter(rnc => 
          rnc.createdBy === userId || 
          rnc.assignedTo === userId || 
          rnc.requester === userId
        );
      }
      
      const stats = {
        total: rncs.length,
        open: rncs.filter(r => r.status === "aberta").length,
        inAnalysis: rncs.filter(r => r.status === "em_analise").length,
        closed: rncs.filter(r => r.status === "fechada").length,
        // Workflow stats
        awaitingApproval: rncs.filter(r => r.workflowStatus === "aguardando_aprovacao").length,
        inActionPlan: rncs.filter(r => r.workflowStatus === "em_plano_acao").length,
        awaitingEvaluation: rncs.filter(r => r.workflowStatus === "aguardando_avaliacao").length,
        overdue: rncs.filter(r => r.workflowStatus === "em_atraso").length,
        completed: rncs.filter(r => r.workflowStatus === "concluida").length,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });


  // Configuration routes - Departments
  app.get("/api/config/departments", authenticateToken, async (req, res) => {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      const departments = await storage.getAllDepartments(includeInactive);
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.post("/api/config/departments", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const departmentData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(departmentData);
      res.status(201).json(department);
    } catch (error) {
      res.status(400).json({ message: "Invalid department data" });
    }
  });

  app.put("/api/config/departments/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      console.log(`Updating department ${req.params.id} with data:`, req.body);
      // Garantir que isActive seja sempre boolean
      const body = { ...req.body };
      if (body.hasOwnProperty('isActive')) {
        body.isActive = Boolean(body.isActive);
      }
      const departmentData = insertDepartmentSchema.partial().parse(body);
      console.log("Parsed department data:", departmentData);
      const department = await storage.updateDepartment(req.params.id, departmentData);
      
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }

      console.log("Updated department result:", department);
      
      // Garantir que isActive seja mapeado corretamente na resposta
      const mappedDepartment = {
        ...department,
        isActive: Boolean(department.isActive || (department as any).is_active)
      };
      
      res.json(mappedDepartment);
    } catch (error) {
      res.status(400).json({ message: "Invalid department data" });
    }
  });

  app.delete("/api/config/departments/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const deleted = await storage.deleteDepartment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Department not found" });
      }

      res.json({ message: "Department deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete department" });
    }
  });

  // Configuration routes - Severities  
  app.get("/api/config/severities", authenticateToken, async (req, res) => {
    try {
      // For admin config page, return all severities (active and inactive)
      // For other uses, return only active severities
      const includeInactive = req.query.includeInactive === 'true';
      const severities = await storage.getAllSeverities(includeInactive);
      res.json(severities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch severities" });
    }
  });

  app.post("/api/config/severities", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const severityData = insertSeveritySchema.parse(req.body);
      const severity = await storage.createSeverity(severityData);
      res.status(201).json(severity);
    } catch (error) {
      res.status(400).json({ message: "Invalid severity data" });
    }
  });

  app.put("/api/config/severities/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Garantir que isActive seja sempre boolean
      const body = { ...req.body };
      if (body.hasOwnProperty('isActive')) {
        body.isActive = Boolean(body.isActive);
      }
      const severityData = insertSeveritySchema.partial().parse(body);
      const severity = await storage.updateSeverity(req.params.id, severityData);
      
      if (!severity) {
        return res.status(404).json({ message: "Severity not found" });
      }

      res.json(severity);
    } catch (error) {
      res.status(400).json({ message: "Invalid severity data" });
    }
  });

  app.delete("/api/config/severities/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const deleted = await storage.deleteSeverity(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Severity not found" });
      }

      res.json({ message: "Severity deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete severity" });
    }
  });

  // Configuration routes - Statuses
  app.get("/api/config/statuses", authenticateToken, async (req, res) => {
    try {
      // For admin config page, return all statuses (active and inactive)
      // For other uses, return only active statuses
      const includeInactive = req.query.includeInactive === 'true';
      const statuses = await storage.getAllStatuses(includeInactive);
      res.json(statuses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statuses" });
    }
  });

  app.post("/api/config/statuses", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const statusData = insertStatusSchema.parse(req.body);
      const status = await storage.createStatus(statusData);
      res.status(201).json(status);
    } catch (error) {
      res.status(400).json({ message: "Invalid status data" });
    }
  });

  app.put("/api/config/statuses/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Garantir que isActive seja sempre boolean
      const body = { ...req.body };
      if (body.hasOwnProperty('isActive')) {
        body.isActive = Boolean(body.isActive);
      }
      const statusData = insertStatusSchema.partial().parse(body);
      const status = await storage.updateStatus(req.params.id, statusData);
      
      if (!status) {
        return res.status(404).json({ message: "Status not found" });
      }

      res.json(status);
    } catch (error) {
      res.status(400).json({ message: "Invalid status data" });
    }
  });

  app.delete("/api/config/statuses/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const deleted = await storage.deleteStatus(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Status not found" });
      }

      res.json({ message: "Status deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete status" });
    }
  });

  // Configuration routes - Reasons (Motivos)
  app.get("/api/config/reasons", authenticateToken, async (req, res) => {
    try {
      const includeInactive = req.query.includeInactive === 'true';
      const reasons = await storage.getAllReasons(includeInactive);
      res.json(reasons);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reasons" });
    }
  });

  app.post("/api/config/reasons", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const reasonData = insertReasonSchema.parse(req.body);
      const reason = await storage.createReason(reasonData);
      res.status(201).json(reason);
    } catch (error) {
      res.status(400).json({ message: "Invalid reason data" });
    }
  });

  app.put("/api/config/reasons/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const body = { ...req.body };
      if (body.hasOwnProperty('isActive')) {
        body.isActive = Boolean(body.isActive);
      }
      const reasonData = insertReasonSchema.partial().parse(body);
      const reason = await storage.updateReason(req.params.id, reasonData);
      
      if (!reason) {
        return res.status(404).json({ message: "Reason not found" });
      }

      res.json(reason);
    } catch (error) {
      res.status(400).json({ message: "Invalid reason data" });
    }
  });

  app.delete("/api/config/reasons/:id", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const deleted = await storage.deleteReason(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Reason not found" });
      }

      res.json({ message: "Reason deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete reason" });
    }
  });

  // Action Plans routes - temporary mock for development
  app.get("/api/actions", authenticateToken, async (req, res) => {
    try {
      // Mock action plans data for development
      const mockActions = [
        {
          id: "1",
          title: "Implementar novo controle de qualidade",
          description: "Criar procedimento para verificação de produtos",
          status: "em_andamento",
          priority: "alta",
          responsible: "João Silva",
          dueDate: "2025-02-15",
          progress: 60
        },
        {
          id: "2", 
          title: "Treinamento da equipe",
          description: "Capacitar funcionários em novos processos",
          status: "pendente",
          priority: "media",
          responsible: "Maria Santos",
          dueDate: "2025-01-30",
          progress: 0
        }
      ];
      res.json(mockActions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch actions" });
    }
  });

  // Object Storage Routes (optional - enable if object storage is configured)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      // For demo purposes, return a simple response
      res.status(200).json({ message: "Object storage not configured in demo" });
    } catch (error) {
      console.error("Error accessing object:", error);
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", async (req, res) => {
    try {
      // For demo purposes, return a mock upload URL
      res.json({ uploadURL: "https://mock-upload-url.com/demo" });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/attachments", async (req, res) => {
    if (!req.body.fileURL) {
      return res.status(400).json({ error: "fileURL is required" });
    }

    try {
      const objectPath = `/objects/demo-${Date.now()}`;
      res.status(200).json({
        objectPath: objectPath,
        fileName: req.body.fileName || "attachment",
        fileSize: req.body.fileSize || 0,
      });
    } catch (error) {
      console.error("Error setting attachment:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Settings routes
  app.get("/api/settings/webhook", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const setting = await storage.getSetting("n8n_webhook_url");
      res.json({ webhookUrl: setting?.value || "" });
    } catch (error) {
      console.error("Error getting webhook URL:", error);
      res.status(500).json({ message: "Failed to get webhook URL" });
    }
  });

  app.post("/api/settings/webhook", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { webhookUrl } = req.body;
      const setting = await storage.setSetting("n8n_webhook_url", webhookUrl, "n8n webhook URL for notifications");
      res.json({ webhookUrl: setting.value });
    } catch (error) {
      console.error("Error saving webhook URL:", error);
      res.status(500).json({ message: "Failed to save webhook URL" });
    }
  });

  app.post("/api/settings/webhook/test", authenticateToken, async (req, res) => {
    try {
      if (!req.user || (req.user as any).role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const setting = await storage.getSetting("n8n_webhook_url");
      const webhookUrl = setting?.value;

      if (!webhookUrl) {
        return res.status(400).json({ message: "Webhook URL not configured" });
      }

      // Send test notification
      const testPayload = {
        recipientEmail: (req.user as any).email,
        recipientName: (req.user as any).name,
        rncId: "TEST-001",
        rncTitle: "Teste de Notificação",
        deadlineDate: new Date().toISOString(),
        message: "Esta é uma notificação de teste do sistema RNC"
      };

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testPayload)
      });

      if (!response.ok) {
        throw new Error(`Webhook responded with status ${response.status}`);
      }

      res.json({ success: true, message: "Notificação de teste enviada com sucesso!" });
    } catch (error) {
      console.error("Error testing webhook:", error);
      res.status(500).json({ success: false, message: error.message || "Falha ao testar webhook" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
