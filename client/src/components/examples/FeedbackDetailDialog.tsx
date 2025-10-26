import { FeedbackDetailDialog } from "../FeedbackDetailDialog";
import { FeedbackItem } from "../FeedbackTable";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const mockItem: FeedbackItem = {
  id: "1",
  customerName: "Michael Chen",
  customerEmail: "m.chen@email.com",
  rating: 4,
  feedback: "Great service overall! The team was very professional and knowledgeable. My only suggestion would be to improve the waiting area - it could use more comfortable seating and maybe some refreshments.",
  aiSummary: "Customer is highly satisfied with service quality and staff professionalism. Main improvement area: upgrade waiting area amenities including seating comfort and beverage options.",
  date: "2025-10-24",
};

export default function FeedbackDetailDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>Open Feedback Dialog</Button>
      <FeedbackDetailDialog item={mockItem} open={open} onOpenChange={setOpen} />
    </div>
  );
}
