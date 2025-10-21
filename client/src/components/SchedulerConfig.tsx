import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Clock, MessageSquare } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface SchedulerConfigProps {
  interval: "hourly" | "daily" | "weekly";
  messageTemplate: string;
  enabled: boolean;
  onIntervalChange: (interval: "hourly" | "daily" | "weekly") => void;
  onMessageTemplateChange: (template: string) => void;
  onMessageTemplateBlur?: () => void;
  onEnabledChange: (enabled: boolean) => void;
}

export function SchedulerConfig({
  interval,
  messageTemplate,
  enabled,
  onIntervalChange,
  onMessageTemplateChange,
  onMessageTemplateBlur,
  onEnabledChange,
}: SchedulerConfigProps) {
  return (
    <Card data-testid="card-scheduler-config">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5 text-primary" />
          Schedule Configuration
        </CardTitle>
        <CardDescription>
          Configure automated commit frequency and messages
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Commit Interval</Label>
          <RadioGroup 
            value={interval} 
            onValueChange={(value) => onIntervalChange(value as "hourly" | "daily" | "weekly")}
            className="gap-3"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="hourly" id="hourly" data-testid="radio-interval-hourly" />
              <Label htmlFor="hourly" className="font-normal cursor-pointer">
                Hourly
                <span className="ml-2 text-xs text-muted-foreground">Every hour</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="daily" id="daily" data-testid="radio-interval-daily" />
              <Label htmlFor="daily" className="font-normal cursor-pointer">
                Daily
                <span className="ml-2 text-xs text-muted-foreground">Once per day</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="weekly" id="weekly" data-testid="radio-interval-weekly" />
              <Label htmlFor="weekly" className="font-normal cursor-pointer">
                Weekly
                <span className="ml-2 text-xs text-muted-foreground">Once per week</span>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="message-template" className="flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4" />
            Commit Message Template
          </Label>
          <Input
            id="message-template"
            placeholder="e.g., Auto-commit: Update on {timestamp}"
            value={messageTemplate}
            onChange={(e) => onMessageTemplateChange(e.target.value)}
            onBlur={onMessageTemplateBlur}
            data-testid="input-message-template"
          />
          <p className="text-xs text-muted-foreground">
            Use {"{timestamp}"} for automatic date/time insertion
          </p>
        </div>

        <div className="flex items-center justify-between rounded-md border p-4">
          <div className="space-y-0.5">
            <Label htmlFor="scheduler-enabled" className="text-base font-medium">
              Enable Scheduler
            </Label>
            <p className="text-sm text-muted-foreground">
              Automatically commit on the configured interval
            </p>
          </div>
          <Switch
            id="scheduler-enabled"
            checked={enabled}
            onCheckedChange={onEnabledChange}
            data-testid="switch-scheduler-enabled"
          />
        </div>
      </CardContent>
    </Card>
  );
}
