import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// User schema (keep existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Commit Configuration Table
export const commitConfigs = pgTable("commit_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repository: text("repository").notNull(),
  owner: text("owner").notNull(),
  branch: text("branch").notNull(),
  interval: text("interval").notNull(),
  messageTemplate: text("message_template").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  lastCommitAt: timestamp("last_commit_at"),
  nextCommitAt: timestamp("next_commit_at"),
});

export const insertCommitConfigSchema = createInsertSchema(commitConfigs, {
  repository: z.string().min(1, "Repository is required"),
  owner: z.string().min(1, "Owner is required"),
  branch: z.string().min(1, "Branch is required"),
  interval: z.enum(["hourly", "daily", "weekly"]),
  messageTemplate: z.string().min(1, "Message template is required"),
}).omit({ id: true });

export const updateCommitConfigSchema = insertCommitConfigSchema.partial();

export type InsertCommitConfig = z.infer<typeof insertCommitConfigSchema>;
export type CommitConfig = typeof commitConfigs.$inferSelect;

// Commit History Table
export const commitHistories = pgTable("commit_histories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repository: text("repository").notNull(),
  owner: text("owner").notNull(),
  branch: text("branch").notNull(),
  commitHash: text("commit_hash").notNull(),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull(),
  type: text("type").notNull(),
});

export const insertCommitHistorySchema = createInsertSchema(commitHistories, {
  type: z.enum(["manual", "auto"]),
}).omit({ id: true });

export type InsertCommitHistory = z.infer<typeof insertCommitHistorySchema>;
export type CommitHistory = typeof commitHistories.$inferSelect;

// GitHub Repository Type
export const githubRepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  owner: z.object({
    login: z.string(),
    avatar_url: z.string().optional(),
  }),
  private: z.boolean(),
  default_branch: z.string(),
});

export type GitHubRepo = z.infer<typeof githubRepoSchema>;

// GitHub Branch Type
export const githubBranchSchema = z.object({
  name: z.string(),
  commit: z.object({
    sha: z.string(),
    url: z.string(),
  }),
  protected: z.boolean(),
});

export type GitHubBranch = z.infer<typeof githubBranchSchema>;
