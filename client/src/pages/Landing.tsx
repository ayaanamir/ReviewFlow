import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="flex items-center gap-2">
              <Star className="h-8 w-8 fill-primary text-primary" />
              <h1 className="text-2xl font-bold">ReviewFlow</h1>
            </div>
          </div>
          <CardTitle className="text-xl">Welcome to ReviewFlow</CardTitle>
          <CardDescription>
            Automate your customer review collection with AI-powered insights
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground text-center">
              Sign in to access your review dashboard and manage customer feedback
            </p>
          </div>
          <Button
            className="w-full"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login"
          >
            Sign in with Replit
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
