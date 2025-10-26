# Automated Review Collection App

## Overview
A full-stack automated review collection system for businesses. The app receives appointment data via webhook, sends review requests to customers, intelligently routes high ratings to public review platforms (Google, Yelp) and collects detailed feedback for low ratings with AI-powered summarization. Includes a comprehensive dashboard for tracking metrics and managing settings.

## Current State
**Status**: Fully Functional
- Database schema implemented with PostgreSQL + Drizzle ORM
- Authentication using Replit Auth
- All API endpoints functional
- Frontend pages connected to backend
- AI-powered feedback summarization integrated
- Dashboard with real-time analytics
- CSV export functionality
- **Email automation system active** with SendGrid integration
  - Background scheduler checks every 5 minutes for review requests to send
  - Automatic retry on failed sends
  - Personalized email templates with review links

## Recent Changes (October 26, 2025)
- **Created in-app Appointments management system**
  - Built Appointments page with table view of all customer appointments
  - Added appointment creation form with full validation (customer info, service, date/time)
  - Automatically calculates and schedules review request emails on creation
  - Shows email status (Pending/Sent) for each appointment
  - Replaced need for external Airtable webhook (both methods now supported)
- **Implemented custom email template integration**
  - Professional dark-themed Transformation Lab email design
  - Added branding settings (business name, logo, contact info)
  - Star rating links in emails for one-click review submission
  - Responsive HTML email with plain text fallback
- **Implemented full email automation system**
  - Integrated SendGrid using Replit connector for transactional emails
  - Created background scheduler that runs every 5 minutes
  - Webhook automatically calculates and schedules review request emails
  - Retry logic for failed email sends with error logging
- Connected all frontend pages to backend APIs replacing mock data
- Fixed apiRequest usage in PublicFeedback and Settings pages
- Implemented AI feedback summarization using Replit AI Integrations (OpenAI)
- Added CSV export endpoint for feedback data
- Completed dashboard stats and rating trend visualizations
- Extended database schema with service and scheduledEmailDate fields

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
- `client/src/pages/Appointments.tsx` - Appointments management with creation form
- `client/src/pages/Settings.tsx` - Settings management with branding and CSV export
- `client/src/pages/PublicFeedback.tsx` - Public review submission form
- `client/src/hooks/useAuth.ts` - Authentication hook

#### Shared
- `shared/schema.ts` - Drizzle schema definitions and Zod validation schemas

### API Endpoints

#### Protected (requires auth)
- `GET /api/auth/user` - Get authenticated user
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/trend` - Rating trend data
- `GET /api/appointments` - All appointments
- `POST /api/appointments` - Create new appointment
- `GET /api/feedback` - All feedback items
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
