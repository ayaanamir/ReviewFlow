# Automated Review Collection App

## Overview
A full-stack automated review collection system for businesses. The app receives appointment data via webhook, sends review requests to customers, intelligently routes high ratings to public review platforms (Google, Yelp) and collects detailed feedback for low ratings with AI-powered summarization. Includes a comprehensive dashboard for tracking metrics and managing settings.

## Current State
**Status**: Fully Functional
- Database schema implemented with PostgreSQL + Drizzle ORM with appointment status tracking
- Authentication using Replit Auth
- All API endpoints functional
- Frontend pages connected to backend with reactive updates
- AI-powered feedback summarization and grouping integrated
- Dashboard with real-time analytics and reactive cache invalidation
- CSV export functionality
- **Appointment status workflow** (pending → done → completed)
  - Upcoming appointments view with filtering
  - Mark as Done functionality triggers email scheduling
  - Waiting for Feedback tracking page
- **Email automation system active** with SendGrid integration
  - Background scheduler checks every 5 minutes for review requests to send
  - Automatic retry on failed sends
  - Personalized email templates with one-click star rating links
  - 5-star ratings auto-redirect to Google/Yelp for public reviews

## Recent Changes (October 26, 2025)
- **Implemented appointment status system**
  - Added `status` field to appointments: "pending" | "done" | "completed"
  - Status flow: pending → done (user marks) → completed (customer submits feedback)
  - Updated Appointments page to show only upcoming appointments (filtered by date)
  - Added "Mark as Done" button that triggers scheduled email sending based on delay settings
- **Created Waiting for Feedback page**
  - Displays appointments where emails have been sent but no customer response yet
  - Helps track pending reviews and follow up timing
  - Accessible via sidebar navigation with Clock icon
- **Built Feedback Analysis page with AI grouping**
  - Uses GPT-4o-mini to analyze and group feedback by common concerns
  - Identifies severity levels (high/medium/low) for each concern category
  - Provides actionable insights for business improvement
  - Accessible via sidebar navigation with MessageSquare icon
- **Enhanced review submission flow**
  - Email star links include `?rating=X` parameter for instant routing
  - 5-star ratings auto-submit and redirect to Google/Yelp review platforms
  - 1-4 star ratings show feedback form with AI summarization
  - Appointments marked as "completed" when feedback received
  - Added loading state for 5-star auto-submit with proper settings wait
- **Implemented reactive dashboard updates**
  - TanStack Query cache invalidation on all mutations
  - Real-time stats updates when appointments marked done or feedback submitted
  - Dashboard, waiting list, and feedback pages all update automatically
- **Updated navigation**
  - Added Waiting for Feedback and Feedback tabs to sidebar
  - Improved user flow with clear status indicators
- **Previous enhancements**
  - Created in-app Appointments management system
  - Custom email template with Transformation Lab branding
  - Full SendGrid email automation with background scheduler
  - AI feedback summarization using Replit AI Integrations
  - CSV export endpoint for feedback data
  - Dashboard stats and rating trend visualizations

## User Preferences
- **Design**: Linear/Notion-inspired clean professional dashboard aesthetic
- **Font**: Inter font family for modern, readable interface
- **AI Integration**: Using Replit AI Integrations (charges to Replit credits, no personal API key needed)
- **Email Service**: SendGrid configured via Replit connector (no manual API key needed)
- **Database**: PostgreSQL with Drizzle ORM

## Project Architecture

### Tech Stack
- **Frontend**: React, Wouter (routing), TanStack Query, Shadcn UI, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OIDC)
- **AI**: OpenAI via Replit AI Integrations

### Database Schema
Located in `shared/schema.ts`:

1. **users** - Business owners authenticated via Replit Auth
   - id (varchar, primary key)
   - username, email

2. **sessions** - Passport session management
   - sid (varchar, primary key)
   - sess (json), expire (timestamp)

3. **appointments** - Customer appointments received from webhook
   - id (varchar, UUID)
   - customerName, customerEmail
   - appointmentDate, service, scheduledEmailDate
   - status (varchar) - "pending" | "done" | "completed"

4. **feedback** - Customer reviews and feedback
   - id (varchar, UUID)
   - appointmentId (foreign key)
   - customerName, customerEmail
   - rating (1-5), feedbackText, aiSummary
   - submittedAt

5. **emailLogs** - Track sent review request emails
   - id (varchar, UUID)
   - appointmentId (foreign key)
   - sentAt, status

6. **settings** - Business configuration
   - id (serial, primary key)
   - delayDays, emailTemplate
   - googleReviewUrl, yelpReviewUrl
   - sendgridApiKey

### Key Files

#### Backend
- `server/index.ts` - Express server setup
- `server/routes.ts` - API endpoints (auth, dashboard, webhook, review submission, settings)
- `server/storage.ts` - Database interface and methods
- `server/replitAuth.ts` - Replit Auth configuration with Passport

#### Frontend
- `client/src/App.tsx` - App shell with routing
- `client/src/pages/Landing.tsx` - Landing page
- `client/src/pages/Dashboard.tsx` - Business dashboard with stats, charts, and feedback list
- `client/src/pages/Appointments.tsx` - Appointments management with creation form and Mark as Done
- `client/src/pages/WaitingForFeedback.tsx` - Track appointments awaiting customer responses
- `client/src/pages/FeedbackAnalysis.tsx` - AI-powered feedback grouping by common concerns
- `client/src/pages/Settings.tsx` - Settings management with branding and CSV export
- `client/src/pages/PublicFeedback.tsx` - Public review submission form with auto-redirect
- `client/src/hooks/useAuth.ts` - Authentication hook

#### Shared
- `shared/schema.ts` - Drizzle schema definitions and Zod validation schemas

### API Endpoints

#### Protected (requires auth)
- `GET /api/auth/user` - Get authenticated user
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/trend` - Rating trend data
- `GET /api/appointments` - Get upcoming appointments
- `POST /api/appointments` - Create new appointment
- `PATCH /api/appointments/:id/done` - Mark appointment as done (triggers email)
- `GET /api/waiting-for-feedback` - Get appointments waiting for responses
- `GET /api/feedback` - All feedback items
- `GET /api/feedback/grouped` - AI-grouped feedback by common concerns
- `GET /api/feedback/export` - CSV export
- `GET /api/settings` - Get settings
- `POST /api/settings` - Update settings (including branding)

#### Public
- `POST /api/webhook/appointment` - Receive appointment from Airtable/CRM
- `GET /api/public/settings` - Get public review URLs
- `POST /api/review/:appointmentId` - Submit customer review

### Email Automation Flow
1. Appointment received via webhook (POST /api/webhook/appointment)
2. System calculates scheduledEmailDate = appointmentDate + delayDays (from settings)
3. Appointment saved to database with scheduled send time
4. Background scheduler runs every 5 minutes checking for due emails
5. When scheduledEmailDate passes, email sent via SendGrid with personalized template
6. Email log created with status 'sent' or 'failed'
7. Failed sends automatically retried on next scheduler run
8. Successfully sent appointments excluded from future runs

### Review Submission Flow
1. Customer receives email with review link containing appointmentId
2. Customer clicks link → lands on `/review/:appointmentId`
3. Customer selects rating (1-5 stars)
4. **If 5 stars**: Redirects to Google/Yelp review page
5. **If 1-4 stars**: Shows feedback form
6. Feedback submitted → AI generates summary for business owner
7. Feedback appears on dashboard with AI insights

### AI Integration
- Uses Replit AI Integrations service (no personal API key required)
- Environment variables automatically provided:
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - `AI_INTEGRATIONS_OPENAI_API_KEY`
- Generates concise summaries for 1-4 star reviews
- Model: `gpt-4o-mini`
- Focuses on actionable insights and improvement areas

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection (auto-configured)
- `SESSION_SECRET` - Session encryption key
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI proxy URL
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (via Replit)
- `REPLIT_DEPLOYMENT` - Deployment environment
- `ISSUER_URL` - Replit Auth OIDC issuer
- `CLIENT_ID` - Replit Auth client ID
- `CLIENT_SECRET` - Replit Auth client secret

### Future Enhancements
1. **Email Scheduling** - Configure SendGrid to automatically send review requests
2. **Multi-user Support** - Allow team members with different roles
3. **Custom Branding** - White-label review pages
4. **SMS Reminders** - Twilio integration for text-based review requests
5. **Advanced Analytics** - Trend predictions, sentiment analysis
6. **Integration Marketplace** - Connect to more CRMs beyond Airtable

### Development Commands
- `npm run dev` - Start development server (port 5000)
- `npm run db:push` - Sync database schema
- `npm run db:studio` - Open Drizzle Studio

### Design Guidelines
See `design_guidelines.md` for detailed UI/UX specifications following Linear/Notion aesthetic principles.
