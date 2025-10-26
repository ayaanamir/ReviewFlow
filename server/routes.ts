import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAppointmentSchema, insertFeedbackSchema, insertSettingsSchema } from "@shared/schema";
import OpenAI from "openai";
import { sendReviewRequestEmail } from "./emailService";

// Using Replit's AI Integrations service for OpenAI access (no personal API key needed)
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats endpoint
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Rating trend endpoint
  app.get('/api/dashboard/trend', isAuthenticated, async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const trend = await storage.getRatingTrend(days);
      res.json(trend);
    } catch (error) {
      console.error("Error fetching trend:", error);
      res.status(500).json({ message: "Failed to fetch trend" });
    }
  });

  // Get all appointments endpoint
  app.get('/api/appointments', isAuthenticated, async (req, res) => {
    try {
      const appointmentsList = await storage.getAllAppointments();
      res.json(appointmentsList);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  // Get upcoming appointments endpoint
  app.get('/api/appointments/upcoming', isAuthenticated, async (req, res) => {
    try {
      const appointmentsList = await storage.getUpcomingAppointments();
      res.json(appointmentsList);
    } catch (error) {
      console.error("Error fetching upcoming appointments:", error);
      res.status(500).json({ message: "Failed to fetch upcoming appointments" });
    }
  });

  // Mark appointment as done endpoint - sends email immediately
  app.patch('/api/appointments/:id/done', isAuthenticated, async (req, res) => {
    try {
      const appointmentId = req.params.id;
      const settings = await storage.getSettings();
      
      // Mark as done with scheduled date set to now (for immediate sending)
      const appointment = await storage.markAppointmentDone(appointmentId, 0);
      
      // Send email immediately
      if (settings) {
        await sendReviewRequestEmail({
          toEmail: appointment.customerEmail,
          customerName: appointment.customerName,
          service: appointment.service || 'service',
          appointmentId: appointment.id,
          settings,
        });
        
        // Log successful send
        await storage.createEmailLog({
          appointmentId: appointment.id,
          status: 'sent',
        });
        
        console.log(`Appointment ${appointmentId} marked as done. Review email sent immediately to ${appointment.customerEmail}`);
      }
      
      res.json({ success: true, appointment });
    } catch (error) {
      console.error("Error marking appointment as done:", error);
      
      // Try to log the failed email attempt
      try {
        await storage.createEmailLog({
          appointmentId: req.params.id,
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        });
      } catch (logError) {
        console.error("Failed to log email error:", logError);
      }
      
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to mark appointment as done" });
      }
    }
  });

  // Get waiting for feedback endpoint
  app.get('/api/waiting-for-feedback', isAuthenticated, async (req, res) => {
    try {
      const waitingList = await storage.getWaitingForFeedback();
      res.json(waitingList);
    } catch (error) {
      console.error("Error fetching waiting for feedback:", error);
      res.status(500).json({ message: "Failed to fetch waiting for feedback" });
    }
  });

  // Create appointment endpoint
  app.post('/api/appointments', isAuthenticated, async (req, res) => {
    try {
      console.log('Creating appointment - validating data...');
      const validatedData = insertAppointmentSchema.parse(req.body);
      console.log('Validation passed. Data:', validatedData);
      
      // Get settings to calculate scheduled email date
      console.log('Fetching settings...');
      const settings = await storage.getSettings();
      console.log('Settings fetched:', settings);
      const delayDays = settings?.delayDays || 3;
      
      // Calculate scheduledEmailDate
      const appointmentDate = new Date(validatedData.appointmentDate);
      const scheduledEmailDate = new Date(appointmentDate);
      scheduledEmailDate.setDate(scheduledEmailDate.getDate() + delayDays);
      
      const appointment = await storage.createAppointment({
        ...validatedData,
        scheduledEmailDate,
      });
      
      console.log(`Appointment created. Review request scheduled for ${scheduledEmailDate.toISOString()}`);
      res.json({ success: true, appointmentId: appointment.id });
    } catch (error) {
      console.error("Error creating appointment:", error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create appointment" });
      }
    }
  });

  // Get all feedback endpoint
  app.get('/api/feedback', isAuthenticated, async (req, res) => {
    try {
      const feedbackList = await storage.getAllFeedback();
      res.json(feedbackList);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  // Export feedback as CSV endpoint
  app.get('/api/feedback/export', isAuthenticated, async (req, res) => {
    try {
      const feedbackList = await storage.getAllFeedback();
      
      const csvHeader = 'Customer Name,Email,Rating,Feedback,AI Summary,Date\n';
      const csvRows = feedbackList.map(item => {
        const feedback = (item.feedbackText || '').replace(/"/g, '""');
        const aiSummary = (item.aiSummary || '').replace(/"/g, '""');
        return `"${item.customerName}","${item.customerEmail}",${item.rating},"${feedback}","${aiSummary}","${item.submittedAt.toISOString()}"`;
      }).join('\n');
      
      const csv = csvHeader + csvRows;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=feedback.csv');
      res.send(csv);
    } catch (error) {
      console.error("Error exporting feedback:", error);
      res.status(500).json({ message: "Failed to export feedback" });
    }
  });

  // Get feedback grouped by common concerns
  app.get('/api/feedback/grouped', isAuthenticated, async (req, res) => {
    try {
      const feedbackList = await storage.getFeedbackNeedingGrouping();
      
      if (feedbackList.length === 0) {
        return res.json({ groups: [] });
      }

      // Use AI to analyze and group feedback by common concerns
      const feedbackTexts = feedbackList.map((f, i) => 
        `${i + 1}. "${f.feedbackText}" (Rating: ${f.rating}/5)`
      ).join('\n');

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are analyzing customer feedback to identify common concerns and themes. Group similar feedback together and identify the main concern category for each group.',
          },
          {
            role: 'user',
            content: `Analyze this customer feedback and group it by common concerns. Return ONLY valid JSON with this exact structure:
{
  "groups": [
    {
      "concern": "Concern category name",
      "description": "Brief description of the concern",
      "feedbackIds": [1, 2, 3],
      "severity": "high|medium|low"
    }
  ]
}

Feedback to analyze:
${feedbackTexts}

Return ONLY the JSON, no other text.`,
          },
        ],
        temperature: 0.3,
      });

      const aiResponse = completion.choices[0]?.message?.content || '{"groups":[]}';
      let groupingResult;
      
      try {
        groupingResult = JSON.parse(aiResponse);
      } catch (parseError) {
        console.error('Failed to parse AI response:', aiResponse);
        groupingResult = { groups: [] };
      }

      // Map feedback IDs back to actual feedback objects
      const groupedFeedback = groupingResult.groups.map((group: any) => ({
        ...group,
        feedback: group.feedbackIds
          .map((id: number) => feedbackList[id - 1])
          .filter((f: any) => f !== undefined),
      }));

      res.json({ groups: groupedFeedback });
    } catch (error) {
      console.error("Error grouping feedback:", error);
      res.status(500).json({ message: "Failed to group feedback" });
    }
  });

  // Webhook endpoint for Airtable (or other CRM)
  app.post('/api/webhook/appointment', async (req, res) => {
    try {
      const validated = insertAppointmentSchema.parse(req.body);
      
      // Get settings to know the delay
      const settings = await storage.getSettings();
      const delayDays = settings?.delayDays || 1;
      
      // Calculate when to send the review request email
      const scheduledEmailDate = new Date(validated.appointmentDate);
      scheduledEmailDate.setDate(scheduledEmailDate.getDate() + delayDays);
      
      // Create appointment with calculated scheduledEmailDate
      const appointment = await storage.createAppointment({
        ...validated,
        scheduledEmailDate,
      });
      
      console.log(`Appointment created. Review request scheduled for ${scheduledEmailDate.toISOString()}`);
      res.json({ success: true, appointmentId: appointment.id });
    } catch (error: any) {
      console.error("Error creating appointment:", error);
      res.status(400).json({ message: error.message || "Failed to create appointment" });
    }
  });

  // Public settings endpoint (only returns redirect URLs)
  app.get('/api/public/settings', async (req, res) => {
    try {
      const settings = await storage.getSettings();
      if (!settings) {
        return res.json({
          googleReviewUrl: "https://g.page/r/your-business",
          yelpReviewUrl: "https://www.yelp.com/biz/your-business",
        });
      }
      // Only return public fields
      res.json({
        googleReviewUrl: settings.googleReviewUrl,
        yelpReviewUrl: settings.yelpReviewUrl,
      });
    } catch (error) {
      console.error("Error fetching public settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  // Public review submission endpoint
  app.post('/api/review/:appointmentId', async (req, res) => {
    try {
      const { appointmentId } = req.params;
      const appointment = await storage.getAppointment(appointmentId);
      
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      // Check if feedback already exists
      const existingFeedback = await storage.getFeedbackByAppointment(appointmentId);
      if (existingFeedback) {
        return res.status(400).json({ message: "Feedback already submitted" });
      }

      const validated = insertFeedbackSchema.parse({
        ...req.body,
        appointmentId,
        customerName: appointment.customerName,
        customerEmail: appointment.customerEmail,
      });

      const feedbackItem = await storage.createFeedback(validated);

      // Mark appointment as completed
      await storage.markAppointmentCompleted(appointmentId);

      // Generate AI summary for 1-4 star reviews
      if (validated.rating >= 1 && validated.rating <= 4 && validated.feedbackText) {
        try {
          const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: "You are an AI assistant that summarizes customer feedback. Provide a concise, actionable summary focusing on what the customer is unhappy about and what should be improved. Keep it to 1-2 sentences."
              },
              {
                role: "user",
                content: `Customer rating: ${validated.rating}/5\nFeedback: ${validated.feedbackText}`
              }
            ],
            max_tokens: 150,
          });

          const aiSummary = completion.choices[0]?.message?.content || "Unable to generate summary";
          await storage.updateFeedbackWithAI(feedbackItem.id, aiSummary);
        } catch (aiError) {
          console.error("Error generating AI summary:", aiError);
          // Continue without AI summary if it fails
        }
      }

      res.json({ success: true, feedbackId: feedbackItem.id, rating: validated.rating });
    } catch (error: any) {
      console.error("Error submitting review:", error);
      res.status(400).json({ message: error.message || "Failed to submit review" });
    }
  });

  // Get settings endpoint
  app.get('/api/settings', isAuthenticated, async (req, res) => {
    try {
      let settings = await storage.getSettings();
      
      // Create default settings if none exist
      if (!settings) {
        settings = await storage.updateSettings({
          delayDays: 1,
          emailTemplate: "Hi {name},\n\nThank you for your recent appointment! We'd love to hear about your experience.\n\nPlease take a moment to rate your visit.",
          googleReviewUrl: "https://g.page/r/your-business",
          yelpReviewUrl: "https://www.yelp.com/biz/your-business",
        });
      }
      
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  // Update settings endpoint
  app.post('/api/settings', isAuthenticated, async (req, res) => {
    try {
      const validated = insertSettingsSchema.parse(req.body);
      const settings = await storage.updateSettings(validated);
      res.json(settings);
    } catch (error: any) {
      console.error("Error updating settings:", error);
      res.status(400).json({ message: error.message || "Failed to update settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
