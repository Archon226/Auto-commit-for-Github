import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getUncachableGitHubClient } from "./github";
import { createCommit, updateScheduler } from "./scheduler";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get user's repositories
  app.get("/api/repos", async (req, res) => {
    try {
      const octokit = await getUncachableGitHubClient();
      const { data: repos } = await octokit.repos.listForAuthenticatedUser({
        sort: "updated",
        per_page: 100,
      });

      res.json(repos);
    } catch (error: any) {
      console.error("Error fetching repositories:", error);
      res.status(500).json({ 
        error: "Failed to fetch repositories",
        message: error.message 
      });
    }
  });

  // Get branches for a repository
  app.get("/api/repos/:owner/:repo/branches", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const octokit = await getUncachableGitHubClient();
      const { data: branches } = await octokit.repos.listBranches({
        owner,
        repo,
        per_page: 100,
      });

      res.json(branches);
    } catch (error: any) {
      console.error("Error fetching branches:", error);
      res.status(500).json({ 
        error: "Failed to fetch branches",
        message: error.message 
      });
    }
  });

  // Get current configuration
  app.get("/api/config", async (req, res) => {
    try {
      const config = await storage.getConfig();
      if (!config) {
        // Return minimal default without persisting
        res.json({
          interval: "daily",
          messageTemplate: "Auto-commit: Update on {timestamp}",
          enabled: false,
          lastCommitAt: null,
          nextCommitAt: null,
        });
      } else {
        res.json(config);
      }
    } catch (error: any) {
      console.error("Error fetching config:", error);
      res.status(500).json({ 
        error: "Failed to fetch configuration",
        message: error.message 
      });
    }
  });

  // Update configuration
  app.post("/api/config", async (req, res) => {
    try {
      const updates = req.body;
      
      // Validate that we're not trying to enable without complete config
      if (updates.enabled === true) {
        const currentConfig = await storage.getConfig();
        
        if (!currentConfig) {
          return res.status(400).json({
            error: "Cannot enable scheduler without complete repository configuration",
            message: "Please select a repository and branch before enabling the scheduler"
          });
        }
        
        const finalRepo = updates.repository ?? currentConfig.repository;
        const finalOwner = updates.owner ?? currentConfig.owner;
        const finalBranch = updates.branch ?? currentConfig.branch;
        const finalMessage = updates.messageTemplate ?? currentConfig.messageTemplate;
        
        if (!finalRepo || !finalOwner || !finalBranch || !finalMessage) {
          return res.status(400).json({
            error: "Cannot enable scheduler without complete repository configuration",
            message: "Please select a repository and branch before enabling the scheduler"
          });
        }
      }
      
      // Update config (may return undefined if not yet persisted)
      const config = await storage.updateConfig(updates);
      
      // Update scheduler if we have persisted config and relevant fields changed
      if (config && ('enabled' in updates || 'interval' in updates || 'repository' in updates || 'branch' in updates || 'owner' in updates)) {
        await updateScheduler();
      }
      
      // Return config or default structure
      if (config) {
        res.json(config);
      } else {
        // Config not yet persisted, return partial updates for UI feedback
        res.json({
          interval: updates.interval || "daily",
          messageTemplate: updates.messageTemplate || "Auto-commit: Update on {timestamp}",
          enabled: false,
          lastCommitAt: null,
          nextCommitAt: null,
          ...updates,
        });
      }
    } catch (error: any) {
      console.error("Error updating config:", error);
      res.status(500).json({ 
        error: "Failed to update configuration",
        message: error.message 
      });
    }
  });

  // Create a manual commit
  app.post("/api/commit", async (req, res) => {
    try {
      const config = await storage.getConfig();
      
      if (!config) {
        return res.status(400).json({ 
          error: "Configuration incomplete. Please select a repository and branch." 
        });
      }

      const commitSha = await createCommit(config, "manual");
      
      res.json({ 
        success: true, 
        commitSha,
        message: "Commit created successfully" 
      });
    } catch (error: any) {
      console.error("Error creating commit:", error);
      res.status(500).json({ 
        error: "Failed to create commit",
        message: error.message 
      });
    }
  });

  // Get commit history
  app.get("/api/history", async (req, res) => {
    try {
      const history = await storage.getHistory();
      res.json(history);
    } catch (error: any) {
      console.error("Error fetching history:", error);
      res.status(500).json({ 
        error: "Failed to fetch history",
        message: error.message 
      });
    }
  });

  const httpServer = createServer(app);

  // Initialize scheduler on startup
  updateScheduler().catch(console.error);

  return httpServer;
}
