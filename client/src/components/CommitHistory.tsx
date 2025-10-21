import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { CommitHistory as CommitHistoryType } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

export function CommitHistory() {
  const { data: history, isLoading } = useQuery<CommitHistoryType[]>({
    queryKey: ["/api/history"],
  });

  return (
    <Card data-testid="card-commit-history">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <History className="h-5 w-5 text-primary" />
          Commit History
        </CardTitle>
        <CardDescription>
          Recent automated and manual commits
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 rounded-md bg-muted" />
              </div>
            ))}
          </div>
        ) : history && history.length > 0 ? (
          <div className="space-y-3">
            {history.map((commit) => (
              <div
                key={commit.id}
                className="group rounded-md border p-4 hover-elevate transition-colors"
                data-testid={`commit-entry-${commit.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={commit.type === "auto" ? "default" : "secondary"}
                        className="text-xs"
                        data-testid={`badge-commit-type-${commit.id}`}
                      >
                        {commit.type}
                      </Badge>
                      <code className="text-xs font-mono text-muted-foreground">
                        {commit.commitHash.substring(0, 7)}
                      </code>
                    </div>
                    <p className="text-sm font-medium leading-tight">
                      {commit.message}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{commit.owner}/{commit.repository}</span>
                      <span>•</span>
                      <span>{commit.branch}</span>
                      <span>•</span>
                      <span data-testid={`text-commit-time-${commit.id}`}>
                        {formatDistanceToNow(new Date(commit.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <a
                    href={`https://github.com/${commit.owner}/${commit.repository}/commit/${commit.commitHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`link-commit-${commit.id}`}
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-dashed p-12 text-center">
            <History className="mx-auto h-10 w-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              No commits yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Trigger a manual commit or enable the scheduler to get started
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
