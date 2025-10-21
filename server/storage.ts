import { type User, type InsertUser, type CommitConfig, type InsertCommitConfig, type CommitHistory, type InsertCommitHistory } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getConfig(): Promise<CommitConfig | undefined>;
  updateConfig(config: Partial<CommitConfig>): Promise<CommitConfig | undefined>;
  
  getHistory(): Promise<CommitHistory[]>;
  addHistoryEntry(entry: InsertCommitHistory): Promise<CommitHistory>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private config: CommitConfig | undefined;
  private pendingConfig: Partial<CommitConfig>; // Temporary storage for incomplete config
  private history: CommitHistory[];

  constructor() {
    this.users = new Map();
    this.config = undefined;
    this.pendingConfig = {};
    this.history = [];
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getConfig(): Promise<CommitConfig | undefined> {
    return this.config;
  }

  async updateConfig(updates: Partial<CommitConfig>): Promise<CommitConfig | undefined> {
    if (!this.config) {
      // Merge updates into pending config
      this.pendingConfig = { ...this.pendingConfig, ...updates };
      
      // Only create persisted config when we have all required fields
      if (this.pendingConfig.repository && this.pendingConfig.owner && this.pendingConfig.branch) {
        this.config = {
          id: randomUUID(),
          repository: this.pendingConfig.repository,
          owner: this.pendingConfig.owner,
          branch: this.pendingConfig.branch,
          interval: this.pendingConfig.interval || "daily",
          messageTemplate: this.pendingConfig.messageTemplate || "Auto-commit: Update on {timestamp}",
          enabled: this.pendingConfig.enabled || false,
          lastCommitAt: this.pendingConfig.lastCommitAt || null,
          nextCommitAt: this.pendingConfig.nextCommitAt || null,
        };
        // Clear pending config after persisting
        this.pendingConfig = {};
      }
    } else {
      // Update existing persisted config
      if (updates.repository !== undefined) this.config.repository = updates.repository;
      if (updates.owner !== undefined) this.config.owner = updates.owner;
      if (updates.branch !== undefined) this.config.branch = updates.branch;
      if (updates.interval !== undefined) this.config.interval = updates.interval;
      if (updates.messageTemplate !== undefined) this.config.messageTemplate = updates.messageTemplate;
      if (updates.enabled !== undefined) this.config.enabled = updates.enabled;
      if (updates.lastCommitAt !== undefined) this.config.lastCommitAt = updates.lastCommitAt;
      if (updates.nextCommitAt !== undefined) this.config.nextCommitAt = updates.nextCommitAt;
    }
    
    return this.config;
  }

  async getHistory(): Promise<CommitHistory[]> {
    return [...this.history].reverse();
  }

  async addHistoryEntry(entry: InsertCommitHistory): Promise<CommitHistory> {
    const historyEntry: CommitHistory = {
      ...entry,
      id: randomUUID(),
      timestamp: entry.timestamp || new Date(),
    };
    this.history.push(historyEntry);
    
    // Keep only last 50 entries
    if (this.history.length > 50) {
      this.history = this.history.slice(-50);
    }
    
    return historyEntry;
  }
}

export const storage = new MemStorage();
