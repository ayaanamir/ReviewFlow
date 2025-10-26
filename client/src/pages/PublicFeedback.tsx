import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StarRating } from "@/components/StarRating";
import { Star, CheckCircle2 } from "lucide-react";
import { useRoute } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import type { Settings } from "@shared/schema";

export default function PublicFeedback() {
  const [, params] = useRoute("/review/:id");
  const appointmentId = params?.id;

  // Read rating from URL query parameter
  const urlParams = new URLSearchParams(window.location.search);
  const initialRating = parseInt(urlParams.get('rating') || '0', 10);

  const [rating, setRating] = useState(initialRating);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Fetch settings for redirect URLs
  const { data: settings } = useQuery<Pick<Settings, "googleReviewUrl" | "yelpReviewUrl">>({
    queryKey: ["/api/public/settings"],
    retry: false,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        "POST",
        `/api/review/${appointmentId}`,
        {
          rating,
          feedbackText: feedback || null,
        }
      );
      return await response.json();
    },
    onSuccess: (data: any) => {
      // Invalidate dashboard and waiting queries to update in real-time
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/trend"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      queryClient.invalidateQueries({ queryKey: ["/api/waiting-for-feedback"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feedback/grouped"] });

      // If 5 stars, redirect to public review sites
      if (data.rating === 5 && settings) {
        // For now, redirect to Google (could be made configurable)
        window.location.href = settings.googleReviewUrl;
      } else {
        setSubmitted(true);
      }
    },
  });

  // Auto-submit if rating is 5 (from email star click)
  // Wait for settings to load first so we have redirect URLs
  useEffect(() => {
    if (initialRating === 5 && !submitted && !submitMutation.isPending && settings) {
      submitMutation.mutate();
    }
  }, [initialRating, settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMutation.mutate();
  };

  // Show loading state while auto-submitting 5-star review
  if (initialRating === 5 && !submitted && !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-2xl text-center shadow-lg">
          <CardContent className="pt-12 pb-12">
            <div className="flex flex-col items-center gap-4">
              <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-muted-foreground">Processing your 5-star review...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-2xl text-center shadow-lg">
          <CardContent className="pt-12 pb-12">
            <CheckCircle2 className="h-16 w-16 text-green-600 dark:text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Thank You!</h2>
            <p className="text-muted-foreground">
              We appreciate your feedback. It helps us improve our service.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If rating 1-4 was clicked from email, show simplified feedback form
  if (initialRating > 0 && initialRating < 5) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-2xl shadow-lg">
          <CardHeader className="space-y-2 text-center">
            <div className="flex justify-center mb-4">
              <Star className="h-10 w-10 fill-primary text-primary" />
            </div>
            <CardTitle className="text-2xl">Thanks for your feedback</CardTitle>
            <CardDescription>
              We appreciate you taking the time to share your experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  You rated your experience {initialRating} star{initialRating !== 1 ? "s" : ""}
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="feedback" className="text-sm font-medium">
                  How can we improve?
                </label>
                <Textarea
                  id="feedback"
                  placeholder="Please share your thoughts so we can make things better..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="min-h-40 resize-none"
                  data-testid="textarea-feedback"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={submitMutation.isPending}
                data-testid="button-submit-feedback"
              >
                {submitMutation.isPending ? "Submitting..." : "Submit Feedback"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-4">
            <Star className="h-10 w-10 fill-primary text-primary" />
          </div>
          <CardTitle className="text-2xl">We'd love your feedback</CardTitle>
          <CardDescription>
            Help us improve by sharing your experience
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm font-medium mb-4">
                  How would you rate your experience?
                </p>
                <div className="flex justify-center">
                  <StarRating
                    rating={rating}
                    size="lg"
                    interactive
                    onRatingChange={setRating}
                  />
                </div>
                {rating > 0 && (
                  <p className="text-sm text-muted-foreground mt-2">
                    You selected {rating} star{rating !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
            </div>

            {rating > 0 && rating < 5 && (
              <div className="space-y-2">
                <label htmlFor="feedback" className="text-sm font-medium">
                  What could we improve?
                </label>
                <Textarea
                  id="feedback"
                  placeholder="Please share your thoughts..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="min-h-32 resize-none"
                  data-testid="textarea-feedback"
                />
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={rating === 0 || submitMutation.isPending}
              data-testid="button-submit-feedback"
            >
              {submitMutation.isPending ? "Submitting..." : "Submit Feedback"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
