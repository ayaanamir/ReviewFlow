import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();
  const [delayDays, setDelayDays] = useState("1");
  const [googleUrl, setGoogleUrl] = useState("https://g.page/r/your-business");
  const [yelpUrl, setYelpUrl] = useState("https://www.yelp.com/biz/your-business");
  const [emailTemplate, setEmailTemplate] = useState(
    "Hi {name},\n\nThank you for your recent appointment! We'd love to hear about your experience.\n\nPlease take a moment to rate your visit."
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Settings saved:", { delayDays, googleUrl, yelpUrl, emailTemplate });
    // TODO: Remove mock functionality - implement real API call
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Customize your review collection preferences
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Email Settings</CardTitle>
            <CardDescription>
              Configure when and how review requests are sent
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="delay">Delay after appointment (days)</Label>
              <Input
                id="delay"
                type="number"
                min="0"
                max="30"
                value={delayDays}
                onChange={(e) => setDelayDays(e.target.value)}
                data-testid="input-delay-days"
              />
              <p className="text-xs text-muted-foreground">
                Number of days to wait before sending review request
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template">Email Template</Label>
              <Textarea
                id="template"
                value={emailTemplate}
                onChange={(e) => setEmailTemplate(e.target.value)}
                className="min-h-32 resize-none"
                data-testid="textarea-email-template"
              />
              <p className="text-xs text-muted-foreground">
                Use {"{name}"} to personalize with customer name
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Review Links</CardTitle>
            <CardDescription>
              URLs where 5-star reviews will be redirected
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="google">Google Review URL</Label>
              <Input
                id="google"
                type="url"
                value={googleUrl}
                onChange={(e) => setGoogleUrl(e.target.value)}
                placeholder="https://g.page/r/your-business"
                data-testid="input-google-url"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="yelp">Yelp Review URL</Label>
              <Input
                id="yelp"
                type="url"
                value={yelpUrl}
                onChange={(e) => setYelpUrl(e.target.value)}
                placeholder="https://www.yelp.com/biz/your-business"
                data-testid="input-yelp-url"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline">
            Cancel
          </Button>
          <Button type="submit" data-testid="button-save-settings">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
