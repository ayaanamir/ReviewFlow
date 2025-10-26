import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Settings } from "@shared/schema";

export default function Settings() {
  const { toast } = useToast();
  const [delayDays, setDelayDays] = useState("1");
  const [googleUrl, setGoogleUrl] = useState("");
  const [yelpUrl, setYelpUrl] = useState("");
  const [emailTemplate, setEmailTemplate] = useState("");
  const [businessName, setBusinessName] = useState("Transformation Lab");
  const [logoUrl, setLogoUrl] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");

  // Fetch settings
  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  // Initialize form with fetched settings
  useEffect(() => {
    if (settings) {
      setDelayDays(settings.delayDays.toString());
      setGoogleUrl(settings.googleReviewUrl);
      setYelpUrl(settings.yelpReviewUrl);
      setEmailTemplate(settings.emailTemplate);
      setBusinessName(settings.businessName || "Transformation Lab");
      setLogoUrl(settings.logoUrl || "");
      setSupportEmail(settings.supportEmail || "");
      setContactPhone(settings.contactPhone || "");
      setContactAddress(settings.contactAddress || "");
    }
  }, [settings]);

  // Update settings mutation
  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/settings", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      delayDays: parseInt(delayDays),
      emailTemplate,
      googleReviewUrl: googleUrl,
      yelpReviewUrl: yelpUrl,
      businessName,
      logoUrl: logoUrl || undefined,
      supportEmail: supportEmail || undefined,
      contactPhone: contactPhone || undefined,
      contactAddress: contactAddress || undefined,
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
            <CardTitle>Business Branding</CardTitle>
            <CardDescription>
              Customize how your business appears in review request emails
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Transformation Lab"
                data-testid="input-business-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://example.com/logo.png"
                data-testid="input-logo-url"
              />
              <p className="text-xs text-muted-foreground">
                Logo will appear in email header (recommended: 56x56px)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supportEmail">Support Email</Label>
              <Input
                id="supportEmail"
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                placeholder="support@transformationlab.com"
                data-testid="input-support-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(586) 277-4029"
                data-testid="input-contact-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactAddress">Contact Address</Label>
              <Input
                id="contactAddress"
                value={contactAddress}
                onChange={(e) => setContactAddress(e.target.value)}
                placeholder="7979 19 Mile Rd, Sterling Heights, MI 48314"
                data-testid="input-contact-address"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Email Settings</CardTitle>
            <CardDescription>
              Configure when review requests are sent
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
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (settings) {
                setDelayDays(settings.delayDays.toString());
                setGoogleUrl(settings.googleReviewUrl);
                setYelpUrl(settings.yelpReviewUrl);
                setEmailTemplate(settings.emailTemplate);
                setBusinessName(settings.businessName || "Transformation Lab");
                setLogoUrl(settings.logoUrl || "");
                setSupportEmail(settings.supportEmail || "");
                setContactPhone(settings.contactPhone || "");
                setContactAddress(settings.contactAddress || "");
              }
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            data-testid="button-save-settings"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
