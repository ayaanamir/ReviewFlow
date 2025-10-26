import { useState } from "react";
import { StatCard } from "@/components/StatCard";
import { FeedbackTable, FeedbackItem } from "@/components/FeedbackTable";
import { FeedbackDetailDialog } from "@/components/FeedbackDetailDialog";
import { RatingChart } from "@/components/RatingChart";
import { Star, Send, MessageSquare, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Feedback } from "@shared/schema";

export default function Dashboard() {
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Fetch dashboard stats
  const { data: stats } = useQuery<{
    totalRequests: number;
    fiveStarCount: number;
    feedbackCount: number;
    averageRating: number;
  }>({
    queryKey: ["/api/dashboard/stats"],
  });

  // Fetch rating trend
  const { data: trendData } = useQuery<Array<{ date: string; rating: number }>>({
    queryKey: ["/api/dashboard/trend"],
    select: (data) => data || [],
  });

  // Fetch all feedback
  const { data: feedbackList } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
  });

  const handleViewDetails = (item: FeedbackItem) => {
    setSelectedFeedback(item);
    setDialogOpen(true);
  };

  const handleExport = () => {
    window.location.href = "/api/feedback/export";
  };

  // Transform feedback data for table
  const feedbackData: FeedbackItem[] = (feedbackList || []).map(item => ({
    id: item.id,
    customerName: item.customerName,
    customerEmail: item.customerEmail,
    rating: item.rating,
    feedback: item.feedbackText || undefined,
    aiSummary: item.aiSummary || undefined,
    date: typeof item.submittedAt === 'string' ? item.submittedAt : new Date(item.submittedAt).toISOString(),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your review collection performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Requests"
          value={stats?.totalRequests || 0}
          icon={Send}
        />
        <StatCard
          title="5-Star Reviews"
          value={stats?.fiveStarCount || 0}
          icon={Star}
        />
        <StatCard
          title="Feedback Received"
          value={stats?.feedbackCount || 0}
          icon={MessageSquare}
        />
        <StatCard
          title="Average Rating"
          value={stats?.averageRating.toFixed(1) || "0.0"}
          icon={TrendingUp}
        />
      </div>

      <RatingChart data={trendData || []} />

      <FeedbackTable
        data={feedbackData}
        onViewDetails={handleViewDetails}
        onExport={handleExport}
      />

      <FeedbackDetailDialog
        item={selectedFeedback}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
