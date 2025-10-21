import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GitCommitHorizontal, Loader2 } from "lucide-react";

interface ManualTriggerProps {
  onTrigger: () => void;
  isLoading: boolean;
  disabled: boolean;
}

export function ManualTrigger({ onTrigger, isLoading, disabled }: ManualTriggerProps) {
  return (
    <Card data-testid="card-manual-trigger">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <GitCommitHorizontal className="h-5 w-5 text-primary" />
          Manual Commit
        </CardTitle>
        <CardDescription>
          Create an instant commit without waiting for the schedule
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          onClick={onTrigger}
          disabled={disabled || isLoading}
          className="w-full h-12 text-base font-semibold"
          data-testid="button-manual-commit"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creating Commit...
            </>
          ) : (
            <>
              <GitCommitHorizontal className="mr-2 h-5 w-5" />
              Commit Now
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
