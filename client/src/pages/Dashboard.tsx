import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { RepositorySelector } from "@/components/RepositorySelector";
import { SchedulerConfig } from "@/components/SchedulerConfig";
import { StatusCard } from "@/components/StatusCard";
import { CommitHistory } from "@/components/CommitHistory";
import { ManualTrigger } from "@/components/ManualTrigger";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CommitConfig } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: config, isLoading: configLoading } = useQuery<CommitConfig>({
    queryKey: ["/api/config"],
    refetchInterval: (data) => {
      // Refetch more frequently if enabled to keep countdown updated
      return data?.enabled ? 5000 : false;
    },
  });

  const [localMessageTemplate, setLocalMessageTemplate] = useState("");

  // Sync local message template with server config
  useEffect(() => {
    if (config?.messageTemplate && !localMessageTemplate) {
      setLocalMessageTemplate(config.messageTemplate);
    }
  }, [config?.messageTemplate]);

  const updateConfigMutation = useMutation({
    mutationFn: async (updates: Partial<CommitConfig>) => {
      return apiRequest("POST", "/api/config", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/config"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update configuration",
        variant: "destructive",
      });
    },
  });

  const manualCommitMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/commit", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/config"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      toast({
        title: "Success",
        description: "Commit created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create commit",
        variant: "destructive",
      });
    },
  });

  const handleRepositoryChange = (owner: string, name: string) => {
    updateConfigMutation.mutate({ owner, repository: name });
  };

  const handleBranchChange = (branch: string) => {
    updateConfigMutation.mutate({ branch });
  };

  const handleIntervalChange = (interval: "hourly" | "daily" | "weekly") => {
    updateConfigMutation.mutate({ interval });
  };

  const handleMessageTemplateChange = (messageTemplate: string) => {
    setLocalMessageTemplate(messageTemplate);
  };

  const handleMessageTemplateBlur = () => {
    if (localMessageTemplate && localMessageTemplate !== config?.messageTemplate) {
      updateConfigMutation.mutate({ messageTemplate: localMessageTemplate });
    }
  };

  const handleEnabledChange = (enabled: boolean) => {
    updateConfigMutation.mutate({ enabled });
  };

  const handleManualCommit = () => {
    manualCommitMutation.mutate();
  };

  const isConfigValid = config?.repository && config?.owner && config?.branch;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container px-4 py-8 md:px-8">
        <div className="mb-8 space-y-2">
          <h2 className="text-3xl font-bold tracking-tight" data-testid="text-dashboard-title">
            Auto-Commit Scheduler
          </h2>
          <p className="text-muted-foreground" data-testid="text-dashboard-description">
            Automate commits to your GitHub repositories on a customizable schedule
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <RepositorySelector
              onRepositoryChange={handleRepositoryChange}
              onBranchChange={handleBranchChange}
              selectedRepo={
                config?.owner && config?.repository
                  ? { owner: config.owner, name: config.repository }
                  : undefined
              }
              selectedBranch={config?.branch}
            />

            <SchedulerConfig
              interval={config?.interval || "daily"}
              messageTemplate={localMessageTemplate || config?.messageTemplate || "Auto-commit: Update on {timestamp}"}
              enabled={config?.enabled || false}
              onIntervalChange={handleIntervalChange}
              onMessageTemplateChange={handleMessageTemplateChange}
              onMessageTemplateBlur={handleMessageTemplateBlur}
              onEnabledChange={handleEnabledChange}
            />

            <ManualTrigger
              onTrigger={handleManualCommit}
              isLoading={manualCommitMutation.isPending}
              disabled={!isConfigValid}
            />
          </div>

          <div className="space-y-6">
            <StatusCard
              enabled={config?.enabled || false}
              lastCommitAt={config?.lastCommitAt ? new Date(config.lastCommitAt).toISOString() : null}
              nextCommitAt={config?.nextCommitAt ? new Date(config.nextCommitAt).toISOString() : null}
            />

            <CommitHistory />
          </div>
        </div>
      </main>
    </div>
  );
}
