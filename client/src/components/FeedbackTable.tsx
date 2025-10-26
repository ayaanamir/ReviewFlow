import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StarRating } from "./StarRating";
import { Eye, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface FeedbackItem {
  id: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  feedback?: string;
  aiSummary?: string;
  date: string;
}

interface FeedbackTableProps {
  data: FeedbackItem[];
  onViewDetails?: (item: FeedbackItem) => void;
  onExport?: () => void;
}

export function FeedbackTable({ data, onViewDetails, onExport }: FeedbackTableProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between p-6 border-b">
        <div>
          <h3 className="text-lg font-semibold">Customer Feedback</h3>
          <p className="text-sm text-muted-foreground">All collected reviews and feedback</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onExport}
          data-testid="button-export-csv"
        >
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.id} data-testid={`row-feedback-${item.id}`}>
                <TableCell className="font-medium" data-testid={`text-customer-name-${item.id}`}>
                  {item.customerName}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.customerEmail}
                </TableCell>
                <TableCell>
                  <StarRating rating={item.rating} size="sm" />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(item.date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {item.rating === 5 ? (
                    <Badge variant="default" className="bg-green-600 hover:bg-green-700 dark:bg-green-700">
                      5-Star
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      Needs Review
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewDetails?.(item)}
                    data-testid={`button-view-${item.id}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
