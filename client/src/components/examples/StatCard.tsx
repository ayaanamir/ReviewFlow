import { StatCard } from "../StatCard";
import { Star, Send, MessageSquare, TrendingUp } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      <StatCard
        title="Total Requests"
        value={248}
        icon={Send}
        trend={{ value: "12%", isPositive: true }}
      />
      <StatCard
        title="5-Star Reviews"
        value={156}
        icon={Star}
        trend={{ value: "8%", isPositive: true }}
      />
      <StatCard
        title="Feedback Received"
        value={42}
        icon={MessageSquare}
      />
      <StatCard
        title="Average Rating"
        value="4.7"
        icon={TrendingUp}
        trend={{ value: "0.3", isPositive: true }}
      />
    </div>
  );
}
