import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StarRating } from "./StarRating";
import { FeedbackItem } from "./FeedbackTable";
import { Sparkles } from "lucide-react";

interface FeedbackDetailDialogProps {
  item: FeedbackItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeedbackDetailDialog({
  item,
  open,
  onOpenChange,
}: FeedbackDetailDialogProps) {
  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid="dialog-feedback-detail">
        <DialogHeader>
          <DialogTitle>Feedback Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-medium">Customer Information</p>
            <div className="space-y-1">
              <p className="text-sm">
                <span className="text-muted-foreground">Name:</span>{" "}
                {item.customerName}
              </p>
              <p className="text-sm">
                <span className="text-muted-foreground">Email:</span>{" "}
                {item.customerEmail}
              </p>
              <p className="text-sm">
                <span className="text-muted-foreground">Date:</span>{" "}
                {new Date(item.date).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Rating</p>
            <StarRating rating={item.rating} size="lg" />
          </div>

          {item.feedback && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Customer Feedback</p>
              <div className="rounded-lg border p-4 bg-muted/50">
                <p className="text-sm">{item.feedback}</p>
              </div>
            </div>
          )}

          {item.aiSummary && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <p className="text-sm font-medium">AI Analysis</p>
              </div>
              <div className="rounded-lg border border-l-4 border-l-primary p-4 bg-card">
                <p className="text-sm">{item.aiSummary}</p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
