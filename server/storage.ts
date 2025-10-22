import { 
  type User, 
  type InsertUser, 
  type Rnc, 
  type InsertRnc,
  type Department,
  type InsertDepartment,
  type Severity,
  type InsertSeverity,
  type Status,
  type InsertStatus,
  type Reason,
  type InsertReason,
  type Setting,
  type InsertSetting
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<string>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  updateUserLastAccess(id: string): Promise<void>;
  
  // RNC methods
  getRnc(id: string): Promise<Rnc | undefined>;
  getAllRncs(): Promise<Rnc[]>;
  createRnc(rnc: InsertRnc): Promise<Rnc>;
  updateRnc(id: string, rnc: Partial<InsertRnc>): Promise<Rnc | undefined>;
  deleteRnc(id: string): Promise<boolean>;
  getRncsByStatus(status: string): Promise<Rnc[]>;
  getRncsByDepartment(department: string): Promise<Rnc[]>;
  
  // Configuration methods
  // Departments
  getAllDepartments(includeInactive?: boolean): Promise<Department[]>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department | undefined>;
  deleteDepartment(id: string): Promise<boolean>;
  
  // Severities
  getAllSeverities(includeInactive?: boolean): Promise<Severity[]>;
  createSeverity(severity: InsertSeverity): Promise<Severity>;
  updateSeverity(id: string, severity: Partial<InsertSeverity>): Promise<Severity | undefined>;
  deleteSeverity(id: string): Promise<boolean>;
  
  // Statuses
  getAllStatuses(includeInactive?: boolean): Promise<Status[]>;
  createStatus(status: InsertStatus): Promise<Status>;
  updateStatus(id: string, status: Partial<InsertStatus>): Promise<Status | undefined>;
  deleteStatus(id: string): Promise<boolean>;
  
  // Reasons
  getAllReasons(includeInactive?: boolean): Promise<Reason[]>;
  createReason(reason: InsertReason): Promise<Reason>;
  updateReason(id: string, reason: Partial<InsertReason>): Promise<Reason | undefined>;
  deleteReason(id: string): Promise<boolean>;
  
  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(key: string, value: string, description?: string): Promise<Setting>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private rncs: Map<string, Rnc>;
  private departments: Map<string, Department>;
  private severities: Map<string, Severity>;
  private statuses: Map<string, Status>;

  constructor() {
    this.users = new Map();
    this.rncs = new Map();
    this.departments = new Map();
    this.severities = new Map();
    this.statuses = new Map();
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    // Initialize default configurations first
    this.initializeDefaultDepartments();
    this.initializeDefaultSeverities();
    this.initializeDefaultStatuses();
    
    // Create default admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: hashedPassword,
      name: "Admin User",
      email: "admin@empresa.com",
      department: "qualidade",
      role: "admin",
      isActive: true,
      lastAccess: null,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Create additional users
    const users = [
      {
        username: "joao.silva",
        name: "João Silva", 
        email: "joao.silva@empresa.com",
        department: "producao",
        role: "user"
      },
      {
        username: "maria.santos",
        name: "Maria Santos",
        email: "maria.santos@empresa.com", 
        department: "qualidade",
        role: "supervisor"
      },
      {
        username: "pedro.costa",
        name: "Pedro Costa",
        email: "pedro.costa@empresa.com",
        department: "manutencao", 
        role: "user"
      }
    ];

    for (const userData of users) {
      const password = await bcrypt.hash("senha123", 10);
      const user: User = {
        id: randomUUID(),
        username: userData.username,
        password,
        name: userData.name,
        email: userData.email,
        department: userData.department,
        role: userData.role,
        isActive: true,
        lastAccess: null,
        createdAt: new Date(),
      };
      this.users.set(user.id, user);
    }
  }

  private initializeDefaultDepartments() {
    const defaultDepartments: Department[] = [
      { id: randomUUID(), name: "producao", description: "Departamento de Produção", isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "qualidade", description: "Departamento de Qualidade", isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "manutencao", description: "Departamento de Manutenção", isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "logistica", description: "Departamento de Logística", isActive: true, createdAt: new Date(), updatedAt: new Date() },
    ];
    
    defaultDepartments.forEach(dept => this.departments.set(dept.id, dept));
  }

  private initializeDefaultSeverities() {
    const defaultSeverities: Severity[] = [
      { id: randomUUID(), name: "baixa", description: "Impacto baixo na operação", color: "#10B981", level: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "media", description: "Impacto médio na operação", color: "#F59E0B", level: 2, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "alta", description: "Impacto alto na operação", color: "#EF4444", level: 3, isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "critica", description: "Impacto crítico - requer ação imediata", color: "#DC2626", level: 4, isActive: true, createdAt: new Date(), updatedAt: new Date() },
    ];
    
    defaultSeverities.forEach(sev => this.severities.set(sev.id, sev));
  }

  private initializeDefaultStatuses() {
    const defaultStatuses: Status[] = [
      { id: randomUUID(), name: "aberta", description: "RNC criada e aguardando análise", color: "#3B82F6", isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "em_analise", description: "RNC em processo de análise", color: "#F59E0B", isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { id: randomUUID(), name: "fechada", description: "RNC resolvida e fechada", color: "#10B981", isActive: true, createdAt: new Date(), updatedAt: new Date() },
    ];
    
    defaultStatuses.forEach(status => this.statuses.set(status.id, status));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<string> {
    const hashedPassword = insertUser.password ? await bcrypt.hash(insertUser.password, 10) : "";
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      password: hashedPassword,
      role: insertUser.role || "user",
      isActive: insertUser.isActive ?? true,
      createdAt: new Date(),
      lastAccess: null 
    };
    this.users.set(id, user);
    return id;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updateData };
    if (updateData.password) {
      updatedUser.password = await bcrypt.hash(updateData.password, 10);
    }
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUserLastAccess(id: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.lastAccess = new Date();
      this.users.set(id, user);
    }
  }

  // RNC methods
  async getRnc(id: string): Promise<Rnc | undefined> {
    return this.rncs.get(id);
  }

  async getAllRncs(): Promise<Rnc[]> {
    return Array.from(this.rncs.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async createRnc(insertRnc: InsertRnc): Promise<Rnc> {
    const id = randomUUID();
    const rnc: Rnc = { 
      ...insertRnc, 
      id,
      status: insertRnc.status || "aberta",
      assignedTo: insertRnc.assignedTo || null,
      responsibleUser: insertRnc.responsibleUser || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.rncs.set(id, rnc);
    return rnc;
  }

  async updateRnc(id: string, updateData: Partial<InsertRnc>): Promise<Rnc | undefined> {
    const rnc = this.rncs.get(id);
    if (!rnc) return undefined;

    const updatedRnc = { ...rnc, ...updateData, updatedAt: new Date() };
    this.rncs.set(id, updatedRnc);
    return updatedRnc;
  }

  async deleteRnc(id: string): Promise<boolean> {
    return this.rncs.delete(id);
  }

  async getRncsByStatus(status: string): Promise<Rnc[]> {
    return Array.from(this.rncs.values()).filter(rnc => rnc.status === status);
  }

  async getRncsByDepartment(department: string): Promise<Rnc[]> {
    return Array.from(this.rncs.values()).filter(rnc => rnc.department === department);
  }

  // Configuration methods - Departments
  async getAllDepartments(): Promise<Department[]> {
    return Array.from(this.departments.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const id = randomUUID();
    const department: Department = { 
      ...insertDepartment, 
      id,
      isActive: insertDepartment.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.departments.set(id, department);
    return department;
  }

  async updateDepartment(id: string, updateData: Partial<InsertDepartment>): Promise<Department | undefined> {
    const department = this.departments.get(id);
    if (!department) return undefined;

    const updatedDepartment = { ...department, ...updateData, updatedAt: new Date() };
    this.departments.set(id, updatedDepartment);
    return updatedDepartment;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    return this.departments.delete(id);
  }

  // Configuration methods - Severities
  async getAllSeverities(includeInactive: boolean = false): Promise<Severity[]> {
    const allSeverities = Array.from(this.severities.values()).sort((a, b) => a.level - b.level);
    return includeInactive ? allSeverities : allSeverities.filter(s => s.isActive);
  }

  async createSeverity(insertSeverity: InsertSeverity): Promise<Severity> {
    const id = randomUUID();
    const severity: Severity = { 
      ...insertSeverity, 
      id,
      level: insertSeverity.level ?? 1,
      color: insertSeverity.color ?? "#6B7280",
      isActive: insertSeverity.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.severities.set(id, severity);
    return severity;
  }

  async updateSeverity(id: string, updateData: Partial<InsertSeverity>): Promise<Severity | undefined> {
    const severity = this.severities.get(id);
    if (!severity) return undefined;

    const updatedSeverity = { ...severity, ...updateData, updatedAt: new Date() };
    this.severities.set(id, updatedSeverity);
    return updatedSeverity;
  }

  async deleteSeverity(id: string): Promise<boolean> {
    return this.severities.delete(id);
  }

  // Configuration methods - Statuses
  async getAllStatuses(includeInactive: boolean = false): Promise<Status[]> {
    const allStatuses = Array.from(this.statuses.values()).sort((a, b) => a.name.localeCompare(b.name));
    return includeInactive ? allStatuses : allStatuses.filter(s => s.isActive);
  }

  async createStatus(insertStatus: InsertStatus): Promise<Status> {
    const id = randomUUID();
    const status: Status = { 
      ...insertStatus, 
      id,
      color: insertStatus.color ?? "#6B7280",
      isActive: insertStatus.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.statuses.set(id, status);
    return status;
  }

  async updateStatus(id: string, updateData: Partial<InsertStatus>): Promise<Status | undefined> {
    const status = this.statuses.get(id);
    if (!status) return undefined;

    const updatedStatus = { ...status, ...updateData, updatedAt: new Date() };
    this.statuses.set(id, updatedStatus);
    return updatedStatus;
  }

  async deleteStatus(id: string): Promise<boolean> {
    return this.statuses.delete(id);
  }
}

export class DBStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const rows = await sql`SELECT * FROM users WHERE id = ${id}`;
    return rows[0] as User | undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const rows = await sql`SELECT * FROM users WHERE username = ${username}`;
    return rows[0] as User | undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const rows = await sql`SELECT * FROM users WHERE email = ${email}`;
    return rows[0] as User | undefined;
  }

  async createUser(insertUser: InsertUser): Promise<string> {
    const hashedPassword = insertUser.password ? await bcrypt.hash(insertUser.password, 10) : "";
    const id = randomUUID();
    
    await sql`
      INSERT INTO users (id, username, password, name, email, department, role, is_active)
      VALUES (${id}, ${insertUser.username}, ${hashedPassword}, ${insertUser.name}, 
              ${insertUser.email}, ${insertUser.department}, ${insertUser.role || "user"}, 
              ${insertUser.isActive ?? true})
    `;
    return id;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const existingUser = await this.getUser(id);
    if (!existingUser) return undefined;

    const hashedPassword = updateData.password ? await bcrypt.hash(updateData.password, 10) : existingUser.password;
    
    await sql`
      UPDATE users SET
        username = ${updateData.username ?? existingUser.username},
        password = ${hashedPassword},
        name = ${updateData.name ?? existingUser.name},
        email = ${updateData.email ?? existingUser.email},
        department = ${updateData.department ?? existingUser.department},
        role = ${updateData.role ?? existingUser.role},
        is_active = ${updateData.isActive ?? existingUser.isActive}
      WHERE id = ${id}
    `;
    
    return this.getUser(id);
  }

  async getAllUsers(): Promise<User[]> {
    const rows = await sql`SELECT * FROM users ORDER BY name`;
    return rows as User[];
  }

  async updateUserLastAccess(id: string): Promise<void> {
    await sql`UPDATE users SET last_access = NOW() WHERE id = ${id}`;
  }

  // RNC methods
  async getRnc(id: string): Promise<Rnc | undefined> {
    const rows = await sql`SELECT * FROM rncs WHERE id = ${id}`;
    return rows[0] as Rnc | undefined;
  }

  async getAllRncs(): Promise<Rnc[]> {
    const rows = await sql`SELECT * FROM rncs ORDER BY created_at DESC`;
    return rows as Rnc[];
  }

  async createRnc(insertRnc: InsertRnc): Promise<Rnc> {
    const id = randomUUID();
    
    await sql`
      INSERT INTO rncs (
        id, title, description, department, severity, status, detection_date, created_by
      ) VALUES (
        ${id}, ${insertRnc.title}, ${insertRnc.description}, ${insertRnc.department}, 
        ${insertRnc.severity}, ${insertRnc.status || 'aberta'}, ${insertRnc.detectionDate}, 
        ${insertRnc.createdBy}
      )
    `;
    
    const created = await this.getRnc(id);
    return created!;
  }

  async updateRnc(id: string, updateData: Partial<InsertRnc>): Promise<Rnc | undefined> {
    const existingRnc = await this.getRnc(id);
    if (!existingRnc) return undefined;

    const fields: string[] = [];
    const values: any[] = [];
    
    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        // Convert camelCase to snake_case for database fields
        const dbKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        fields.push(`${dbKey} = $${values.length + 1}`);
        values.push(value);
      }
    });

    if (fields.length > 0) {
      const query = `UPDATE rncs SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${values.length + 1}`;
      values.push(id);
      await sql(query, values);
    }

    return this.getRnc(id);
  }

  async deleteRnc(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM rncs WHERE id = ${id}`;
    return (result as any).count > 0;
  }

  async getRncsByStatus(status: string): Promise<Rnc[]> {
    const rows = await sql`SELECT * FROM rncs WHERE status = ${status} ORDER BY created_at DESC`;
    return rows as Rnc[];
  }

  async getRncsByDepartment(department: string): Promise<Rnc[]> {
    const rows = await sql`SELECT * FROM rncs WHERE department = ${department} ORDER BY created_at DESC`;
    return rows as Rnc[];
  }

  // Configuration methods - Departments  
  async getAllDepartments(includeInactive: boolean = false): Promise<Department[]> {
    console.log("🔍🔍🔍 STORAGE FUNCTION CALLED: getAllDepartments with includeInactive =", includeInactive);
    
    try {
      const query = includeInactive 
        ? `SELECT d.*, u.name as manager_name, u.email as manager_email 
           FROM departments d 
           LEFT JOIN users u ON d.manager_id = u.id 
           ORDER BY d.name`
        : `SELECT d.*, u.name as manager_name, u.email as manager_email 
           FROM departments d 
           LEFT JOIN users u ON d.manager_id = u.id 
           WHERE d.is_active = true 
           ORDER BY d.name`;
      console.log("🔍 STORAGE: Executing query:", query);
      
      const rows = await sql(query);
      console.log("🔍 STORAGE: Raw query result:", rows.length, "rows");
      console.log("🔍 STORAGE: Sample rows:", JSON.stringify(rows.slice(0, 2), null, 2));
      
      // Converter is_active para isActive explicitamente
      const result = rows.map(row => ({
        id: row.id,
        name: row.name,
        description: row.description,
        isActive: Boolean(row.is_active),
        createdAt: row.created_at,
        updatedAt: row.updated_at
      })) as Department[];
      
      console.log("🔍 STORAGE: Final mapped result:", result.length, "departments");
      return result;
    } catch (error) {
      console.error("🚨 STORAGE: Error in getAllDepartments:", error);
      throw error;
    }
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const id = randomUUID();
    
    await sql`
      INSERT INTO departments (id, name, description, manager_id, is_active)
      VALUES (${id}, ${insertDepartment.name}, ${insertDepartment.description}, 
              ${insertDepartment.managerId || null}, ${insertDepartment.isActive ?? true})
    `;
    
    const created = await sql`
      SELECT d.*, u.name as manager_name, u.email as manager_email 
      FROM departments d 
      LEFT JOIN users u ON d.manager_id = u.id 
      WHERE d.id = ${id}
    `;
    const row = created[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      managerId: row.manager_id,
      managerName: row.manager_name,
      managerEmail: row.manager_email,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Department;
  }

  async updateDepartment(id: string, updateData: Partial<InsertDepartment>): Promise<Department | undefined> {
    const existing = await sql`SELECT * FROM departments WHERE id = ${id}`;
    if (existing.length === 0) return undefined;

    // Explicitly handle boolean conversion for isActive
    const isActiveValue = updateData.isActive !== undefined ? updateData.isActive : existing[0].is_active;

    await sql`
      UPDATE departments SET
        name = ${updateData.name ?? existing[0].name},
        description = ${updateData.description ?? existing[0].description},
        manager_id = ${updateData.managerId !== undefined ? updateData.managerId : existing[0].manager_id},
        is_active = ${isActiveValue},
        updated_at = NOW()
      WHERE id = ${id}
    `;
    
    const updated = await sql`
      SELECT d.*, u.name as manager_name, u.email as manager_email 
      FROM departments d 
      LEFT JOIN users u ON d.manager_id = u.id 
      WHERE d.id = ${id}
    `;
    const row = updated[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      managerId: row.manager_id,
      managerName: row.manager_name,
      managerEmail: row.manager_email,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Department;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM departments WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  // Configuration methods - Severities
  async getAllSeverities(includeInactive: boolean = false): Promise<Severity[]> {
    const rows = includeInactive
      ? await sql`SELECT * FROM severities ORDER BY level`
      : await sql`SELECT * FROM severities WHERE is_active = true ORDER BY level`;
    
    // Mapear is_active para isActive explicitamente
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      level: row.level,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    })) as Severity[];
  }

  async createSeverity(insertSeverity: InsertSeverity): Promise<Severity> {
    const id = randomUUID();
    
    await sql`
      INSERT INTO severities (id, name, description, color, level, is_active)
      VALUES (${id}, ${insertSeverity.name}, ${insertSeverity.description}, 
              ${insertSeverity.color ?? "#6B7280"}, ${insertSeverity.level ?? 1},
              ${insertSeverity.isActive ?? true})
    `;
    
    const created = await sql`SELECT * FROM severities WHERE id = ${id}`;
    const row = created[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      level: row.level,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Severity;
  }

  async updateSeverity(id: string, updateData: Partial<InsertSeverity>): Promise<Severity | undefined> {
    const existing = await sql`SELECT * FROM severities WHERE id = ${id}`;
    if (existing.length === 0) return undefined;

    // Explicitly handle boolean conversion for isActive
    const isActiveValue = updateData.isActive !== undefined ? updateData.isActive : existing[0].is_active;

    await sql`
      UPDATE severities SET
        name = ${updateData.name ?? existing[0].name},
        description = ${updateData.description ?? existing[0].description},
        color = ${updateData.color ?? existing[0].color},
        level = ${updateData.level ?? existing[0].level},
        is_active = ${isActiveValue},
        updated_at = NOW()
      WHERE id = ${id}
    `;
    
    const updated = await sql`SELECT * FROM severities WHERE id = ${id}`;
    const row = updated[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      level: row.level,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Severity;
  }

  async deleteSeverity(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM severities WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  // Configuration methods - Statuses
  async getAllStatuses(includeInactive: boolean = false): Promise<Status[]> {
    const rows = includeInactive
      ? await sql`SELECT * FROM statuses ORDER BY name`
      : await sql`SELECT * FROM statuses WHERE is_active = true ORDER BY name`;
    
    // Mapear is_active para isActive explicitamente
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    })) as Status[];
  }

  async createStatus(insertStatus: InsertStatus): Promise<Status> {
    const id = randomUUID();
    
    await sql`
      INSERT INTO statuses (id, name, description, color, is_active)
      VALUES (${id}, ${insertStatus.name}, ${insertStatus.description}, 
              ${insertStatus.color ?? "#6B7280"}, ${insertStatus.isActive ?? true})
    `;
    
    const created = await sql`SELECT * FROM statuses WHERE id = ${id}`;
    const row = created[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Status;
  }

  async updateStatus(id: string, updateData: Partial<InsertStatus>): Promise<Status | undefined> {
    const existing = await sql`SELECT * FROM statuses WHERE id = ${id}`;
    if (existing.length === 0) return undefined;

    // Explicitly handle boolean conversion for isActive
    const isActiveValue = updateData.isActive !== undefined ? updateData.isActive : existing[0].is_active;

    await sql`
      UPDATE statuses SET
        name = ${updateData.name ?? existing[0].name},
        description = ${updateData.description ?? existing[0].description},
        color = ${updateData.color ?? existing[0].color},
        is_active = ${isActiveValue},
        updated_at = NOW()
      WHERE id = ${id}
    `;
    
    const updated = await sql`SELECT * FROM statuses WHERE id = ${id}`;
    const row = updated[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      color: row.color,
      isActive: Boolean(row.is_active),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Status;
  }

  async deleteStatus(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM statuses WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }
}

// Database Storage implementation using PostgreSQL
export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await sql`SELECT * FROM users WHERE id = ${id}`;
    if (result.length === 0) return undefined;
    
    const row = result[0];
    return {
      id: row.id,
      username: row.username,
      password: row.password,
      name: row.name,
      email: row.email,
      department: row.department,
      role: row.role,
      isActive: row.is_active,
      lastAccess: row.last_access,
      createdAt: row.created_at
    } as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await sql`SELECT * FROM users WHERE username = ${username}`;
    if (result.length === 0) return undefined;
    
    const row = result[0];
    return {
      id: row.id,
      username: row.username,
      password: row.password,
      name: row.name,
      email: row.email,
      department: row.department,
      role: row.role,
      isActive: row.is_active,
      lastAccess: row.last_access,
      createdAt: row.created_at
    } as User;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (result.length === 0) return undefined;
    
    const row = result[0];
    return {
      id: row.id,
      username: row.username,
      password: row.password,
      name: row.name,
      email: row.email,
      department: row.department,
      role: row.role,
      isActive: row.is_active,
      lastAccess: row.last_access,
      createdAt: row.created_at
    } as User;
  }

  async createUser(insertUser: InsertUser): Promise<string> {
    const hashedPassword = insertUser.password ? await bcrypt.hash(insertUser.password, 10) : "";
    const result = await sql`
      INSERT INTO users (username, password, name, email, department, role, is_active)
      VALUES (${insertUser.username}, ${hashedPassword}, ${insertUser.name}, ${insertUser.email}, ${insertUser.department}, ${insertUser.role || 'user'}, ${insertUser.isActive ?? true})
      RETURNING id
    `;
    return result[0].id;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    let updateQuery = 'UPDATE users SET ';
    const updates = [];
    const values = [];
    let index = 1;

    if (updateData.name !== undefined) {
      updates.push(`name = $${index++}`);
      values.push(updateData.name);
    }
    if (updateData.email !== undefined) {
      updates.push(`email = $${index++}`);
      values.push(updateData.email);
    }
    if (updateData.username !== undefined) {
      updates.push(`username = $${index++}`);
      values.push(updateData.username);
    }
    if (updateData.department !== undefined) {
      updates.push(`department = $${index++}`);
      values.push(updateData.department);
    }
    if (updateData.role !== undefined) {
      updates.push(`role = $${index++}`);
      values.push(updateData.role);
    }
    if (updateData.isActive !== undefined) {
      updates.push(`is_active = $${index++}`);
      values.push(updateData.isActive);
    }
    if (updateData.password !== undefined) {
      const hashedPassword = await bcrypt.hash(updateData.password, 10);
      updates.push(`password = $${index++}`);
      values.push(hashedPassword);
    }

    if (updates.length === 0) return undefined;

    updateQuery += updates.join(', ') + ` WHERE id = $${index} RETURNING *`;
    values.push(id);

    const result = await sql(updateQuery, values);
    if (result.length === 0) return undefined;
    
    // Convert snake_case to camelCase
    const row = result[0];
    return {
      id: row.id,
      username: row.username,
      password: row.password,
      name: row.name,
      email: row.email,
      department: row.department,
      role: row.role,
      isActive: row.is_active,
      lastAccess: row.last_access,
      createdAt: row.created_at
    } as User;
  }

  async getAllUsers(): Promise<User[]> {
    const result = await sql`SELECT * FROM users ORDER BY created_at DESC`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      id: row.id,
      username: row.username,
      password: row.password,
      name: row.name,
      email: row.email,
      department: row.department,
      role: row.role,
      isActive: row.is_active,
      lastAccess: row.last_access,
      createdAt: row.created_at
    })) as User[];
  }

  async updateUserLastAccess(id: string): Promise<void> {
    await sql`UPDATE users SET last_access = NOW() WHERE id = ${id}`;
  }

  // RNC methods
  async getRnc(id: string): Promise<Rnc | undefined> {
    const result = await sql`SELECT * FROM rncs WHERE id = ${id}`;
    if (result.length === 0) return undefined;
    
    // Convert snake_case to camelCase
    const row = result[0];
    return {
      ...row,
      detectionDate: row.detection_date,
      createdBy: row.created_by,
      assignedTo: row.assigned_to,
      requestingArea: row.requesting_area,
      destinationDepartment: row.destination_department,
      methodAnalysis: row.method_analysis,
      machineAnalysis: row.machine_analysis,
      materialAnalysis: row.material_analysis,
      manpowerAnalysis: row.manpower_analysis,
      measurementAnalysis: row.measurement_analysis,
      environmentAnalysis: row.environment_analysis,
      correctiveAction: row.corrective_action,
      preventiveAction: row.preventive_action,
      responsibleUser: row.responsible_user,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workflowStatus: row.workflow_status,
      approverId: row.approver_id,
      approvalDate: row.approval_date,
      deadlineDate: row.deadline_date,
      responseDate: row.response_date,
      efficacyEvaluated: row.efficacy_evaluated,
      efficacyEvaluationDate: row.efficacy_evaluation_date,
      efficacyResult: row.efficacy_result
    } as Rnc;
  }

  async getAllRncs(): Promise<Rnc[]> {
    const result = await sql`SELECT * FROM rncs ORDER BY created_at DESC`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      detectionDate: row.detection_date,
      createdBy: row.created_by,
      assignedTo: row.assigned_to,
      requestingArea: row.requesting_area,
      destinationDepartment: row.destination_department,
      methodAnalysis: row.method_analysis,
      machineAnalysis: row.machine_analysis,
      materialAnalysis: row.material_analysis,
      manpowerAnalysis: row.manpower_analysis,
      measurementAnalysis: row.measurement_analysis,
      environmentAnalysis: row.environment_analysis,
      correctiveAction: row.corrective_action,
      preventiveAction: row.preventive_action,
      responsibleUser: row.responsible_user,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workflowStatus: row.workflow_status,
      approverId: row.approver_id,
      approvalDate: row.approval_date,
      deadlineDate: row.deadline_date,
      responseDate: row.response_date,
      efficacyEvaluated: row.efficacy_evaluated,
      efficacyEvaluationDate: row.efficacy_evaluation_date,
      efficacyResult: row.efficacy_result
    })) as Rnc[];
  }

  async createRnc(insertRnc: InsertRnc): Promise<Rnc> {
    const result = await sql`
      INSERT INTO rncs (
        title, description, department, severity, status, detection_date, created_by, assigned_to,
        requester, requesting_area, destination_department,
        method_analysis, machine_analysis, material_analysis, manpower_analysis, measurement_analysis, environment_analysis,
        why1, why2, why3, why4, why5,
        corrective_action, preventive_action, responsible_user, deadline, verification
      )
      VALUES (
        ${insertRnc.title}, ${insertRnc.description}, ${insertRnc.department}, ${insertRnc.severity}, 
        ${insertRnc.status || 'aberta'}, ${insertRnc.detectionDate}, ${insertRnc.createdBy}, ${insertRnc.assignedTo || null},
        ${insertRnc.requester || ''}, ${insertRnc.requestingArea || ''}, ${insertRnc.destinationDepartment || ''},
        ${insertRnc.methodAnalysis || null}, ${insertRnc.machineAnalysis || null}, ${insertRnc.materialAnalysis || null}, 
        ${insertRnc.manpowerAnalysis || null}, ${insertRnc.measurementAnalysis || null}, ${insertRnc.environmentAnalysis || null},
        ${insertRnc.why1 || null}, ${insertRnc.why2 || null}, ${insertRnc.why3 || null}, ${insertRnc.why4 || null}, ${insertRnc.why5 || null},
        ${insertRnc.correctiveAction || null}, ${insertRnc.preventiveAction || null}, ${insertRnc.responsibleUser || null}, 
        ${insertRnc.deadline || null}, ${insertRnc.verification || null}
      )
      RETURNING *
    `;
    return result[0];
  }

  async updateRnc(id: string, updateData: Partial<InsertRnc>): Promise<Rnc | undefined> {
    const updates: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Add all possible fields that can be updated
    if (updateData.title !== undefined) {
      updates.push(`title = $${index++}`);
      values.push(updateData.title);
    }
    if (updateData.description !== undefined) {
      updates.push(`description = $${index++}`);
      values.push(updateData.description);
    }
    if (updateData.department !== undefined) {
      updates.push(`department = $${index++}`);
      values.push(updateData.department);
    }
    if (updateData.severity !== undefined) {
      updates.push(`severity = $${index++}`);
      values.push(updateData.severity);
    }
    if (updateData.status !== undefined) {
      updates.push(`status = $${index++}`);
      values.push(updateData.status);
    }
    if (updateData.detectionDate !== undefined) {
      updates.push(`detection_date = $${index++}`);
      values.push(updateData.detectionDate);
    }
    if (updateData.assignedTo !== undefined) {
      updates.push(`assigned_to = $${index++}`);
      values.push(updateData.assignedTo);
    }
    if (updateData.requester !== undefined) {
      updates.push(`requester = $${index++}`);
      values.push(updateData.requester);
    }
    if (updateData.requestingArea !== undefined) {
      updates.push(`requesting_area = $${index++}`);
      values.push(updateData.requestingArea);
    }
    if (updateData.destinationDepartment !== undefined) {
      updates.push(`destination_department = $${index++}`);
      values.push(updateData.destinationDepartment);
    }
    // Analysis fields
    if (updateData.methodAnalysis !== undefined) {
      updates.push(`method_analysis = $${index++}`);
      values.push(updateData.methodAnalysis);
    }
    if (updateData.machineAnalysis !== undefined) {
      updates.push(`machine_analysis = $${index++}`);
      values.push(updateData.machineAnalysis);
    }
    if (updateData.materialAnalysis !== undefined) {
      updates.push(`material_analysis = $${index++}`);
      values.push(updateData.materialAnalysis);
    }
    if (updateData.manpowerAnalysis !== undefined) {
      updates.push(`manpower_analysis = $${index++}`);
      values.push(updateData.manpowerAnalysis);
    }
    if (updateData.measurementAnalysis !== undefined) {
      updates.push(`measurement_analysis = $${index++}`);
      values.push(updateData.measurementAnalysis);
    }
    if (updateData.environmentAnalysis !== undefined) {
      updates.push(`environment_analysis = $${index++}`);
      values.push(updateData.environmentAnalysis);
    }
    // 5 Whys fields
    if (updateData.why1 !== undefined) {
      updates.push(`why1 = $${index++}`);
      values.push(updateData.why1);
    }
    if (updateData.why2 !== undefined) {
      updates.push(`why2 = $${index++}`);
      values.push(updateData.why2);
    }
    if (updateData.why3 !== undefined) {
      updates.push(`why3 = $${index++}`);
      values.push(updateData.why3);
    }
    if (updateData.why4 !== undefined) {
      updates.push(`why4 = $${index++}`);
      values.push(updateData.why4);
    }
    if (updateData.why5 !== undefined) {
      updates.push(`why5 = $${index++}`);
      values.push(updateData.why5);
    }
    // Action plan fields
    if (updateData.correctiveAction !== undefined) {
      updates.push(`corrective_action = $${index++}`);
      values.push(updateData.correctiveAction);
    }
    if (updateData.preventiveAction !== undefined) {
      updates.push(`preventive_action = $${index++}`);
      values.push(updateData.preventiveAction);
    }
    if (updateData.responsibleUser !== undefined) {
      updates.push(`responsible_user = $${index++}`);
      values.push(updateData.responsibleUser);
    }
    if (updateData.deadline !== undefined) {
      updates.push(`deadline = $${index++}`);
      values.push(updateData.deadline);
    }
    if (updateData.verification !== undefined) {
      updates.push(`verification = $${index++}`);
      values.push(updateData.verification);
    }

    if (updates.length === 0) {
      // If no fields to update, just return the existing record
      return await this.getRnc(id);
    }

    // Always update the updated_at timestamp
    updates.push(`updated_at = NOW()`);
    
    const updateQuery = `UPDATE rncs SET ${updates.join(', ')} WHERE id = $${index} RETURNING *`;
    values.push(id);

    try {
      const result = await sql(updateQuery, values);
      return result[0] || undefined;
    } catch (error) {
      console.error('Database update error:', error);
      throw error;
    }
  }

  async deleteRnc(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM rncs WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  async getRncsByStatus(status: string): Promise<Rnc[]> {
    const result = await sql`SELECT * FROM rncs WHERE status = ${status} ORDER BY created_at DESC`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      detectionDate: row.detection_date,
      createdBy: row.created_by,
      assignedTo: row.assigned_to,
      requestingArea: row.requesting_area,
      destinationDepartment: row.destination_department,
      methodAnalysis: row.method_analysis,
      machineAnalysis: row.machine_analysis,
      materialAnalysis: row.material_analysis,
      manpowerAnalysis: row.manpower_analysis,
      measurementAnalysis: row.measurement_analysis,
      environmentAnalysis: row.environment_analysis,
      correctiveAction: row.corrective_action,
      preventiveAction: row.preventive_action,
      responsibleUser: row.responsible_user,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workflowStatus: row.workflow_status,
      approverId: row.approver_id,
      approvalDate: row.approval_date,
      deadlineDate: row.deadline_date,
      responseDate: row.response_date,
      efficacyEvaluated: row.efficacy_evaluated,
      efficacyEvaluationDate: row.efficacy_evaluation_date,
      efficacyResult: row.efficacy_result
    })) as Rnc[];
  }

  async getRncsByDepartment(department: string): Promise<Rnc[]> {
    const result = await sql`SELECT * FROM rncs WHERE department = ${department} ORDER BY created_at DESC`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      detectionDate: row.detection_date,
      createdBy: row.created_by,
      assignedTo: row.assigned_to,
      requestingArea: row.requesting_area,
      destinationDepartment: row.destination_department,
      methodAnalysis: row.method_analysis,
      machineAnalysis: row.machine_analysis,
      materialAnalysis: row.material_analysis,
      manpowerAnalysis: row.manpower_analysis,
      measurementAnalysis: row.measurement_analysis,
      environmentAnalysis: row.environment_analysis,
      correctiveAction: row.corrective_action,
      preventiveAction: row.preventive_action,
      responsibleUser: row.responsible_user,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workflowStatus: row.workflow_status,
      approverId: row.approver_id,
      approvalDate: row.approval_date,
      deadlineDate: row.deadline_date,
      responseDate: row.response_date,
      efficacyEvaluated: row.efficacy_evaluated,
      efficacyEvaluationDate: row.efficacy_evaluation_date,
      efficacyResult: row.efficacy_result
    })) as Rnc[];
  }

  // Configuration methods - Departments
  async getAllDepartments(includeInactive: boolean = false): Promise<Department[]> {
    const result = includeInactive
      ? await sql`SELECT * FROM departments ORDER BY name`
      : await sql`SELECT * FROM departments WHERE is_active = true ORDER BY name`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      managerId: row.manager_id
    })) as Department[];
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const result = await sql`
      INSERT INTO departments (name, description, is_active)
      VALUES (${insertDepartment.name}, ${insertDepartment.description || null}, ${insertDepartment.isActive ?? true})
      RETURNING *
    `;
    const row = result[0];
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      managerId: row.manager_id
    } as Department;
  }

  async updateDepartment(id: string, updateData: Partial<InsertDepartment>): Promise<Department | undefined> {
    let updateQuery = 'UPDATE departments SET updated_at = NOW()';
    const values = [];
    let index = 1;

    if (updateData.name !== undefined) {
      updateQuery += `, name = $${index++}`;
      values.push(updateData.name);
    }
    if (updateData.description !== undefined) {
      updateQuery += `, description = $${index++}`;
      values.push(updateData.description);
    }
    if (updateData.isActive !== undefined) {
      updateQuery += `, is_active = $${index++}`;
      values.push(updateData.isActive);
    }

    updateQuery += ` WHERE id = $${index} RETURNING *`;
    values.push(id);

    const result = await sql(updateQuery, values);
    const row = result[0];
    if (!row) return undefined;
    
    // Convert snake_case to camelCase
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      managerId: row.manager_id
    } as Department;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM departments WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  // Severities
  async getAllSeverities(includeInactive: boolean = false): Promise<Severity[]> {
    const result = includeInactive
      ? await sql`SELECT * FROM severities ORDER BY level, name`
      : await sql`SELECT * FROM severities WHERE is_active = true ORDER BY level, name`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    })) as Severity[];
  }

  async createSeverity(insertSeverity: InsertSeverity): Promise<Severity> {
    const result = await sql`
      INSERT INTO severities (name, description, color, level, is_active)
      VALUES (${insertSeverity.name}, ${insertSeverity.description || null}, ${insertSeverity.color}, ${insertSeverity.level}, ${insertSeverity.isActive ?? true})
      RETURNING *
    `;
    const row = result[0];
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Severity;
  }

  async updateSeverity(id: string, updateData: Partial<InsertSeverity>): Promise<Severity | undefined> {
    let updateQuery = 'UPDATE severities SET updated_at = NOW()';
    const values = [];
    let index = 1;

    if (updateData.name !== undefined) {
      updateQuery += `, name = $${index++}`;
      values.push(updateData.name);
    }
    if (updateData.description !== undefined) {
      updateQuery += `, description = $${index++}`;
      values.push(updateData.description);
    }
    if (updateData.color !== undefined) {
      updateQuery += `, color = $${index++}`;
      values.push(updateData.color);
    }
    if (updateData.level !== undefined) {
      updateQuery += `, level = $${index++}`;
      values.push(updateData.level);
    }
    if (updateData.isActive !== undefined) {
      updateQuery += `, is_active = $${index++}`;
      values.push(updateData.isActive);
    }

    updateQuery += ` WHERE id = $${index} RETURNING *`;
    values.push(id);

    const result = await sql(updateQuery, values);
    const row = result[0];
    if (!row) return undefined;
    
    // Convert snake_case to camelCase
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Severity;
  }

  async deleteSeverity(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM severities WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  // Statuses
  async getAllStatuses(includeInactive: boolean = false): Promise<Status[]> {
    const result = includeInactive
      ? await sql`SELECT * FROM statuses ORDER BY name`
      : await sql`SELECT * FROM statuses WHERE is_active = true ORDER BY name`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    })) as Status[];
  }

  async createStatus(insertStatus: InsertStatus): Promise<Status> {
    const result = await sql`
      INSERT INTO statuses (name, description, color, is_active)
      VALUES (${insertStatus.name}, ${insertStatus.description || null}, ${insertStatus.color}, ${insertStatus.isActive ?? true})
      RETURNING *
    `;
    const row = result[0];
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Status;
  }

  async updateStatus(id: string, updateData: Partial<InsertStatus>): Promise<Status | undefined> {
    let updateQuery = 'UPDATE statuses SET updated_at = NOW()';
    const values = [];
    let index = 1;

    if (updateData.name !== undefined) {
      updateQuery += `, name = $${index++}`;
      values.push(updateData.name);
    }
    if (updateData.description !== undefined) {
      updateQuery += `, description = $${index++}`;
      values.push(updateData.description);
    }
    if (updateData.color !== undefined) {
      updateQuery += `, color = $${index++}`;
      values.push(updateData.color);
    }
    if (updateData.isActive !== undefined) {
      updateQuery += `, is_active = $${index++}`;
      values.push(updateData.isActive);
    }

    updateQuery += ` WHERE id = $${index} RETURNING *`;
    values.push(id);

    const result = await sql(updateQuery, values);
    const row = result[0];
    if (!row) return undefined;
    
    // Convert snake_case to camelCase
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Status;
  }

  async deleteStatus(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM statuses WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  // Reasons
  async getAllReasons(includeInactive: boolean = false): Promise<Reason[]> {
    const result = includeInactive
      ? await sql`SELECT * FROM reasons ORDER BY name`
      : await sql`SELECT * FROM reasons WHERE is_active = true ORDER BY name`;
    
    // Convert snake_case to camelCase
    return result.map(row => ({
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    })) as Reason[];
  }

  async createReason(insertReason: InsertReason): Promise<Reason> {
    const result = await sql`
      INSERT INTO reasons (name, description, is_active)
      VALUES (${insertReason.name}, ${insertReason.description || null}, ${insertReason.isActive ?? true})
      RETURNING *
    `;
    const row = result[0];
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Reason;
  }

  async updateReason(id: string, updateData: Partial<InsertReason>): Promise<Reason | undefined> {
    let updateQuery = 'UPDATE reasons SET updated_at = NOW()';
    const values = [];
    let index = 1;

    if (updateData.name !== undefined) {
      updateQuery += `, name = $${index++}`;
      values.push(updateData.name);
    }
    if (updateData.description !== undefined) {
      updateQuery += `, description = $${index++}`;
      values.push(updateData.description);
    }
    if (updateData.isActive !== undefined) {
      updateQuery += `, is_active = $${index++}`;
      values.push(updateData.isActive);
    }

    updateQuery += ` WHERE id = $${index} RETURNING *`;
    values.push(id);

    const result = await sql(updateQuery, values);
    const row = result[0];
    if (!row) return undefined;
    
    // Convert snake_case to camelCase
    return {
      ...row,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Reason;
  }

  async deleteReason(id: string): Promise<boolean> {
    const result = await sql`DELETE FROM reasons WHERE id = ${id} RETURNING *`;
    return result.length > 0;
  }

  // Settings methods
  async getSetting(key: string): Promise<Setting | undefined> {
    const result = await sql`SELECT * FROM settings WHERE key = ${key}`;
    const row = result[0];
    if (!row) return undefined;
    
    return {
      ...row,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    } as Setting;
  }

  async setSetting(key: string, value: string, description?: string): Promise<Setting> {
    const existing = await this.getSetting(key);
    
    if (existing) {
      const result = await sql`
        UPDATE settings 
        SET value = ${value}, description = ${description || null}, updated_at = NOW()
        WHERE key = ${key}
        RETURNING *
      `;
      const row = result[0];
      return {
        ...row,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      } as Setting;
    } else {
      const result = await sql`
        INSERT INTO settings (key, value, description)
        VALUES (${key}, ${value}, ${description || null})
        RETURNING *
      `;
      const row = result[0];
      return {
        ...row,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      } as Setting;
    }
  }
}

export const storage = new DatabaseStorage();
