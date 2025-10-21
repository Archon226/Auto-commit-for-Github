import cron from "node-cron";
import { storage } from "./storage";
import { getUncachableGitHubClient } from "./github";
import type { CommitConfig } from "@shared/schema";

let scheduledTask: cron.ScheduledTask | null = null;

function isConfigValid(config: CommitConfig | undefined): boolean {
  if (!config) return false;
  if (!config.repository || config.repository === "") return false;
  if (!config.owner || config.owner === "") return false;
  if (!config.branch || config.branch === "") return false;
  if (!config.messageTemplate || config.messageTemplate === "") return false;
  if (!config.enabled) return false;
  return true;
}

async function createCommit(config: CommitConfig, type: "auto" | "manual" = "auto") {
  try {
    // Validate configuration
    if (!config.repository || !config.owner || !config.branch || !config.messageTemplate ||
        config.repository === "" || config.owner === "" || config.branch === "" || config.messageTemplate === "") {
      throw new Error("Invalid configuration: missing repository, owner, branch, or message template");
    }

    const octokit = await getUncachableGitHubClient();

    // Get the current branch reference
    const { data: ref } = await octokit.git.getRef({
      owner: config.owner,
      repo: config.repository,
      ref: `heads/${config.branch}`,
    });

    // Get the current commit
    const { data: commit } = await octokit.git.getCommit({
      owner: config.owner,
      repo: config.repository,
      commit_sha: ref.object.sha,
    });

    // Create a new file with timestamp to ensure there's always a change
    const timestamp = new Date();
    const filename = `.autocommit/${timestamp.toISOString().replace(/[:.]/g, '-')}.txt`;
    const message = config.messageTemplate.replace("{timestamp}", timestamp.toISOString());

    // Create a blob for the new file
    const { data: blob } = await octokit.git.createBlob({
      owner: config.owner,
      repo: config.repository,
      content: Buffer.from(`Auto-commit generated at ${timestamp.toISOString()}`).toString('base64'),
      encoding: 'base64',
    });

    // Create a new tree with the file
    const { data: tree } = await octokit.git.createTree({
      owner: config.owner,
      repo: config.repository,
      base_tree: commit.tree.sha,
      tree: [
        {
          path: filename,
          mode: '100644',
          type: 'blob',
          sha: blob.sha,
        },
      ],
    });

    // Create a new commit
    const { data: newCommit } = await octokit.git.createCommit({
      owner: config.owner,
      repo: config.repository,
      message,
      tree: tree.sha,
      parents: [ref.object.sha],
    });

    // Update the reference to point to the new commit
    await octokit.git.updateRef({
      owner: config.owner,
      repo: config.repository,
      ref: `heads/${config.branch}`,
      sha: newCommit.sha,
    });

    // Add to history
    const now = new Date();
    await storage.addHistoryEntry({
      repository: config.repository,
      owner: config.owner,
      branch: config.branch,
      commitHash: newCommit.sha,
      message,
      timestamp: now,
      type,
    });

    // Update last commit time
    await storage.updateConfig({
      lastCommitAt: now,
    });

    return newCommit.sha;
  } catch (error) {
    console.error("Error creating commit:", error);
    throw error;
  }
}

function calculateNextCommitTime(interval: "hourly" | "daily" | "weekly"): Date {
  const now = new Date();
  switch (interval) {
    case "hourly":
      return new Date(now.getTime() + 60 * 60 * 1000);
    case "daily":
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    case "weekly":
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  }
}

function getCronExpression(interval: "hourly" | "daily" | "weekly"): string {
  switch (interval) {
    case "hourly":
      return "0 * * * *"; // Every hour at minute 0
    case "daily":
      return "0 0 * * *"; // Every day at midnight
    case "weekly":
      return "0 0 * * 0"; // Every Sunday at midnight
  }
}

export async function updateScheduler() {
  const config = await storage.getConfig();

  // Stop existing task
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }

  // Only schedule if we have valid, enabled configuration
  if (!isConfigValid(config)) {
    // Clear next commit time if config is invalid
    const currentConfig = await storage.getConfig();
    if (currentConfig) {
      await storage.updateConfig({ nextCommitAt: null });
    }
    return;
  }

  // Calculate next commit time
  const nextCommitAt = calculateNextCommitTime(config!.interval);
  await storage.updateConfig({ nextCommitAt });

  // Create new scheduled task
  const cronExpression = getCronExpression(config!.interval);
  scheduledTask = cron.schedule(cronExpression, async () => {
    try {
      const currentConfig = await storage.getConfig();
      if (isConfigValid(currentConfig)) {
        await createCommit(currentConfig!, "auto");
        
        // Update next commit time after successful commit
        const nextTime = calculateNextCommitTime(currentConfig!.interval);
        await storage.updateConfig({ nextCommitAt: nextTime });
      }
    } catch (error) {
      console.error("Scheduled commit failed:", error);
      // Don't disable scheduler on failure, just log it
    }
  });
}

export { createCommit };
