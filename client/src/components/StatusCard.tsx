import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface StatusCardProps {
  enabled: boolean;
  lastCommitAt: string | null;
  nextCommitAt: string | null;
}

export function StatusCard({ enabled, lastCommitAt, nextCommitAt }: StatusCardProps) {
  const [timeUntilNext, setTimeUntilNext] = useState<string>("");

  useEffect(() => {
    if (!nextCommitAt || !enabled) {
      setTimeUntilNext("");
      return;
    }

    const updateCountdown = () => {
      const next = new Date(nextCommitAt);
      const now = new Date();
      const diff = next.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeUntilNext("Processing...");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeUntilNext(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeUntilNext(`${minutes}m ${seconds}s`);
      } else {
        setTimeUntilNext(`${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [nextCommitAt, enabled]);

  return (
    <Card data-testid="card-status">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar className="h-5 w-5 text-primary" />
          Status
        </CardTitle>
        <CardDescription>
          Current scheduler status and timing
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Scheduler Status</span>
          <Badge 
            variant={enabled ? "default" : "secondary"}
            className="gap-1.5"
            data-testid="badge-scheduler-status"
          >
            <div className={`h-2 w-2 rounded-full ${enabled ? 'bg-chart-2' : 'bg-muted-foreground'}`} />
            {enabled ? "Active" : "Inactive"}
          </Badge>
        </div>

        {enabled && nextCommitAt && (
          <div className="space-y-2 rounded-md border p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Next Commit In
            </div>
            <div 
              className="font-mono text-3xl font-bold tabular-nums tracking-tight"
              data-testid="text-countdown"
            >
              {timeUntilNext || "Calculating..."}
            </div>
          </div>
        )}

        {!enabled && (
          <div className="rounded-md border border-dashed p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Enable the scheduler to see the countdown
            </p>
          </div>
        )}

        {lastCommitAt && (
          <div className="flex items-start gap-3 rounded-md bg-muted/50 p-3">
            <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">Last Commit</p>
              <p className="text-xs text-muted-foreground" data-testid="text-last-commit">
                {formatDistanceToNow(new Date(lastCommitAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
