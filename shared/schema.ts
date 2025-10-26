import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  appointmentDate: timestamp("appointment_date").notNull(),
  service: text("service"),
  scheduledEmailDate: timestamp("scheduled_email_date"),
  status: text("status").notNull().default('pending'),
  emailSent: boolean("email_sent").notNull().default(false),
  emailSentAt: timestamp("email_sent_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appointmentId: varchar("appointment_id").notNull().references(() => appointments.id),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  rating: integer("rating").notNull(),
  feedbackText: text("feedback_text"),
  aiSummary: text("ai_summary"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const emailLogs = pgTable("email_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appointmentId: varchar("appointment_id").notNull().references(() => appointments.id),
  recipient: text("recipient").notNull(),
  status: text("status").notNull(),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
  errorMessage: text("error_message"),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  delayDays: integer("delay_days").notNull().default(1),
  emailTemplate: text("email_template").notNull(),
  googleReviewUrl: text("google_review_url").notNull(),
  yelpReviewUrl: text("yelp_review_url").notNull(),
  businessName: text("business_name").notNull().default('Transformation Lab'),
  logoUrl: text("logo_url"),
  supportEmail: text("support_email"),
  contactPhone: text("contact_phone"),
  contactAddress: text("contact_address"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const upsertUserSchema = createInsertSchema(users);

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  status: true,
  emailSent: true,
  emailSentAt: true,
  createdAt: true,
}).extend({
  appointmentDate: z.coerce.date(), // Accept string or Date, coerce to Date
  scheduledEmailDate: z.coerce.date().optional(), // Allow optional scheduling override
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  submittedAt: true,
  aiSummary: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;

export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedback.$inferSelect;

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

export type EmailLog = typeof emailLogs.$inferSelect;
