import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { Feedback } from "@shared/schema";
import { AlertCircle, TrendingDown, TrendingUp, MessageSquare } from "lucide-react";
import { format } from "date-fns";

interface FeedbackGroup {
  concern: string;
  description: string;
  feedbackIds: number[];
  severity: 'high' | 'medium' | 'low';
  feedback: Feedback[];
}

interface GroupedResponse {
  groups: FeedbackGroup[];
}

export default function FeedbackAnalysis() {
  const { data, isLoading } = useQuery<GroupedResponse>({
    queryKey: ["/api/feedback/grouped"],
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <AlertCircle className="w-4 h-4" />;
      case 'medium':
        return <TrendingDown className="w-4 h-4" />;
      case 'low':
        return <TrendingUp className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
          Feedback Analysis
        </h1>
        <p className="text-muted-foreground mt-2">
          Customer feedback grouped by common concerns using AI
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              Analyzing feedback with AI...
            </div>
          </CardContent>
        </Card>
      ) : !data || data.groups.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-2">No feedback to analyze yet</p>
              <p className="text-sm text-muted-foreground">
                Feedback from 1-4 star ratings will appear here grouped by common concerns.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Total Concerns</CardDescription>
                <CardTitle className="text-3xl" data-testid="text-total-concerns">
                  {data.groups.length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>High Priority</CardDescription>
                <CardTitle className="text-3xl text-red-600 dark:text-red-400" data-testid="text-high-priority">
                  {data.groups.filter(g => g.severity === 'high').length}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Total Feedback Items</CardDescription>
                <CardTitle className="text-3xl" data-testid="text-total-feedback">
                  {data.groups.reduce((sum, g) => sum + g.feedback.length, 0)}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Common Concerns</CardTitle>
              <CardDescription>
                AI-identified themes from customer feedback
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {data.groups.map((group, index) => (
                  <AccordionItem key={index} value={`group-${index}`} data-testid={`accordion-group-${index}`}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-3 w-full">
                        <Badge className={getSeverityColor(group.severity)}>
                          <div className="flex items-center gap-1">
                            {getSeverityIcon(group.severity)}
                            <span className="capitalize">{group.severity}</span>
                          </div>
                        </Badge>
                        <div className="flex-1 text-left">
                          <div className="font-semibold">{group.concern}</div>
                          <div className="text-sm text-muted-foreground">{group.description}</div>
                        </div>
                        <Badge variant="secondary" className="ml-auto">
                          {group.feedback.length} {group.feedback.length === 1 ? 'item' : 'items'}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4 pt-4">
                        {group.feedback.map((item, feedbackIndex) => (
                          <div
                            key={item.id}
                            className="border-l-2 border-muted pl-4 py-2"
                            data-testid={`feedback-item-${item.id}`}
                          >
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div>
                                <div className="font-medium">{item.customerName}</div>
                                <div className="text-sm text-muted-foreground">{item.customerEmail}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">
                                  {item.rating} ⭐
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  {format(new Date(item.submittedAt), 'MMM d, yyyy')}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm mb-2">{item.feedbackText}</p>
                            {item.aiSummary && (
                              <div className="bg-muted rounded-md p-3 mt-2">
                                <div className="text-xs font-medium text-muted-foreground mb-1">AI Summary</div>
                                <p className="text-sm">{item.aiSummary}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
