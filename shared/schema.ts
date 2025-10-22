import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  department: text("department").notNull(),
  role: text("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  lastAccess: timestamp("last_access"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const departmentEnum = pgEnum("department", ["producao", "qualidade", "manutencao", "logistica"]);
export const severityEnum = pgEnum("severity", ["baixa", "media", "alta", "critica"]);
export const statusEnum = pgEnum("status", ["aberta", "em_analise", "fechada"]);

// Configuration tables for managing dropdown values
export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  managerId: varchar("manager_id").references(() => users.id), // Gestor responsável
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const severities = pgTable("severities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  color: text("color").notNull().default("#6B7280"), // Hex color for UI display
  level: integer("level").notNull().default(1), // Numeric level for sorting (1=lowest, 4=highest)
  deadlineDays: integer("deadline_days").notNull().default(7), // Prazo em dias para resposta
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const statuses = pgTable("statuses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  color: text("color").notNull().default("#6B7280"), // Hex color for UI display
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const reasons = pgTable("reasons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value"),
  description: text("description"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const rncs = pgTable("rncs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  department: text("department").notNull(),
  severity: text("severity").notNull(),
  status: text("status").notNull().default("aberta"),
  reason: text("reason"), // Motivo da RNC
  detectionDate: timestamp("detection_date").notNull(),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  assignedTo: varchar("assigned_to").references(() => users.id),
  
  // New fields for requester information
  requester: varchar("requester").references(() => users.id).notNull(), // Quem solicitou a RNC (usuário)
  requestingArea: text("requesting_area").notNull().default(""), // Área solicitante  
  destinationDepartment: text("destination_department").notNull().default(""), // Departamento destino
  
  // Workflow status fields
  workflowStatus: text("workflow_status").notNull().default("aguardando_aprovacao"), // aguardando_aprovacao, aprovada, em_plano_acao, aguardando_avaliacao, concluida, em_atraso
  approverId: varchar("approver_id").references(() => users.id), // Admin que aprovou
  approvalDate: timestamp("approval_date"), // Data da aprovação
  deadlineDate: timestamp("deadline_date"), // Prazo baseado na gravidade
  responseDate: timestamp("response_date"), // Quando o usuário respondeu com plano de ação
  efficacyEvaluated: boolean("efficacy_evaluated").notNull().default(false), // Se passou por avaliação
  efficacyEvaluationDate: timestamp("efficacy_evaluation_date"), // Data da avaliação
  efficacyResult: text("efficacy_result"), // Resultado da avaliação (eficaz/não eficaz)
  
  // Ishikawa Analysis (6M)
  methodAnalysis: text("method_analysis"),
  machineAnalysis: text("machine_analysis"),
  materialAnalysis: text("material_analysis"),
  manpowerAnalysis: text("manpower_analysis"),
  measurementAnalysis: text("measurement_analysis"),
  environmentAnalysis: text("environment_analysis"),
  
  // 5 Whys Analysis
  why1: text("why1"),
  why2: text("why2"),
  why3: text("why3"),
  why4: text("why4"),
  why5: text("why5"),
  
  // Action Plan
  correctiveAction: text("corrective_action"),
  preventiveAction: text("preventive_action"),
  responsibleUser: varchar("responsible_user").references(() => users.id),
  deadline: timestamp("deadline"),
  verification: text("verification"),
  
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastAccess: true,
});

export const insertRncSchema = createInsertSchema(rncs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Configuration schemas
export const insertDepartmentSchema = createInsertSchema(departments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  managerId: z.string().optional().nullable(), // Permitir null/undefined para campos opcionais
});

export const insertSeveritySchema = createInsertSchema(severities).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStatusSchema = createInsertSchema(statuses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReasonSchema = createInsertSchema(reasons).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSettingSchema = createInsertSchema(settings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertRnc = z.infer<typeof insertRncSchema>;
export type Rnc = typeof rncs.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;

// Configuration types
export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type Severity = typeof severities.$inferSelect;
export type InsertSeverity = z.infer<typeof insertSeveritySchema>;
export type Status = typeof statuses.$inferSelect;
export type InsertStatus = z.infer<typeof insertStatusSchema>;
export type Reason = typeof reasons.$inferSelect;
export type InsertReason = z.infer<typeof insertReasonSchema>;
export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;
