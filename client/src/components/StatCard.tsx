import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export function StatCard({ title, value, icon: Icon, trend }: StatCardProps) {
  return (
    <Card data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-semibold tabular-nums" data-testid={`text-stat-value-${title.toLowerCase().replace(/\s+/g, "-")}`}>
          {value}
        </div>
        {trend && (
          <p className="text-xs text-muted-foreground mt-2">
            <span className={trend.isPositive ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"}>
              {trend.isPositive ? "↑" : "↓"} {trend.value}
            </span>{" "}
            from last month
          </p>
        )}
      </CardContent>
    </Card>
  );
}
