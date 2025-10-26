import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import type { Appointment } from "@shared/schema";
import { Calendar, Mail, Clock } from "lucide-react";
import { format } from "date-fns";

export default function WaitingForFeedback() {
  const { data: waiting, isLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/waiting-for-feedback"],
  });

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM d, yyyy h:mm a");
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
          Waiting for Feedback
        </h1>
        <p className="text-muted-foreground mt-2">
          Customers who received review requests but haven't responded yet
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Responses</CardTitle>
          <CardDescription>
            Review requests have been sent to these customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading...
            </div>
          ) : !waiting || waiting.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-2">All caught up!</p>
              <p className="text-sm text-muted-foreground">
                No pending responses at the moment.
              </p>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Appointment Date</TableHead>
                    <TableHead>Email Sent</TableHead>
                    <TableHead>Days Waiting</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {waiting.map((appointment) => {
                    const emailSentDate = appointment.emailSentAt ? new Date(appointment.emailSentAt) : null;
                    const daysWaiting = emailSentDate
                      ? Math.floor((Date.now() - emailSentDate.getTime()) / (1000 * 60 * 60 * 24))
                      : 0;

                    return (
                      <TableRow key={appointment.id} data-testid={`row-waiting-${appointment.id}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium" data-testid={`text-customer-name-${appointment.id}`}>
                              {appointment.customerName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {appointment.customerEmail}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell data-testid={`text-service-${appointment.id}`}>
                          {appointment.service || "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{formatDate(new Date(appointment.appointmentDate).toISOString())}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {emailSentDate ? (
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm">
                                {formatDate(emailSentDate.toISOString())}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm">
                              {daysWaiting} {daysWaiting === 1 ? 'day' : 'days'}
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
