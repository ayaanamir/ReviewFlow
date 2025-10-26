import { FeedbackTable, FeedbackItem } from "../FeedbackTable";

const mockData: FeedbackItem[] = [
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
    feedback: "Great service, but wait time could be improved.",
    aiSummary: "Customer satisfied overall but suggests reducing wait times.",
    date: "2025-10-24",
  },
  {
    id: "3",
    customerName: "Emily Rodriguez",
    customerEmail: "emily.r@email.com",
    rating: 3,
    feedback: "Service was okay, staff seemed rushed.",
    aiSummary: "Customer felt staff was hurried, impacting service quality.",
    date: "2025-10-23",
  },
];

export default function FeedbackTableExample() {
  return (
    <div className="p-6">
      <FeedbackTable
        data={mockData}
        onViewDetails={(item) => console.log("View details:", item)}
        onExport={() => console.log("Export CSV triggered")}
      />
    </div>
  );
}
