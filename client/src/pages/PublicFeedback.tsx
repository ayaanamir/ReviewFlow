import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StarRating } from "@/components/StarRating";
import { Star, CheckCircle2 } from "lucide-react";

export default function PublicFeedback() {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Feedback submitted:", { rating, feedback });
    // TODO: Remove mock functionality - implement real API call
    setSubmitted(true);
  };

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
              disabled={rating === 0}
              data-testid="button-submit-feedback"
            >
              Submit Feedback
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
