import { useState } from "react";
import { StatCard } from "@/components/StatCard";
import { FeedbackTable, FeedbackItem } from "@/components/FeedbackTable";
import { FeedbackDetailDialog } from "@/components/FeedbackDetailDialog";
import { RatingChart } from "@/components/RatingChart";
import { Star, Send, MessageSquare, TrendingUp } from "lucide-react";

// TODO: Remove mock data
const mockFeedbackData: FeedbackItem[] = [
  {
    id: "1",
    customerName: "Sarah Johnson",
    customerEmail: "sarah.j@email.com",
    rating: 5,
    date: "2025-10-25",
  },
  {
    id: "2",
    customerName: "Michael Chen",
    customerEmail: "m.chen@email.com",
    rating: 4,
    feedback: "Great service overall! The team was very professional. Wait time could be shorter.",
    aiSummary: "Customer satisfied with service quality and professionalism. Suggests reducing wait times.",
    date: "2025-10-24",
  },
  {
    id: "3",
    customerName: "Emily Rodriguez",
    customerEmail: "emily.r@email.com",
    rating: 3,
    feedback: "Service was okay, but staff seemed rushed and didn't answer all my questions.",
    aiSummary: "Customer felt staff was hurried. Improvement needed in customer communication and taking time to address concerns.",
    date: "2025-10-23",
  },
  {
    id: "4",
    customerName: "David Kim",
    customerEmail: "d.kim@email.com",
    rating: 5,
    date: "2025-10-22",
  },
  {
    id: "5",
    customerName: "Lisa Anderson",
    customerEmail: "lisa.a@email.com",
    rating: 2,
    feedback: "Not satisfied. Long wait and the service didn't meet expectations.",
    aiSummary: "Customer experienced long wait times and unmet expectations. Requires investigation into service quality standards.",
    date: "2025-10-21",
  },
];

const mockChartData = [
  { date: "Oct 1", rating: 4.2 },
  { date: "Oct 5", rating: 4.3 },
  { date: "Oct 10", rating: 4.5 },
  { date: "Oct 15", rating: 4.4 },
  { date: "Oct 20", rating: 4.6 },
  { date: "Oct 25", rating: 4.7 },
];

export default function Dashboard() {
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleViewDetails = (item: FeedbackItem) => {
    setSelectedFeedback(item);
    setDialogOpen(true);
  };

  const handleExport = () => {
    console.log("Exporting CSV...");
    // TODO: Remove mock functionality - implement real CSV export
  };

  // TODO: Remove mock calculations
  const totalRequests = 248;
  const fiveStarCount = 156;
  const feedbackCount = 42;
  const averageRating = 4.7;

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
          value={totalRequests}
          icon={Send}
          trend={{ value: "12%", isPositive: true }}
        />
        <StatCard
          title="5-Star Reviews"
          value={fiveStarCount}
          icon={Star}
          trend={{ value: "8%", isPositive: true }}
        />
        <StatCard
          title="Feedback Received"
          value={feedbackCount}
          icon={MessageSquare}
        />
        <StatCard
          title="Average Rating"
          value={averageRating.toFixed(1)}
          icon={TrendingUp}
          trend={{ value: "0.3", isPositive: true }}
        />
      </div>

      <RatingChart data={mockChartData} />

      <FeedbackTable
        data={mockFeedbackData}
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
