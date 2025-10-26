import { db } from "./db";
import {
  users,
  appointments,
  feedback,
  emailLogs,
  settings,
  type User,
  type UpsertUser,
  type Appointment,
  type InsertAppointment,
  type Feedback,
  type InsertFeedback,
  type Settings,
  type InsertSettings,
  type EmailLog,
} from "@shared/schema";
import { eq, desc, sql, and, gte } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Appointment methods
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  getAllAppointments(): Promise<Appointment[]>;
  getPendingAppointments(): Promise<Appointment[]>;
  markEmailSent(id: string): Promise<void>;

  // Feedback methods
  createFeedback(feedbackData: InsertFeedback): Promise<Feedback>;
  updateFeedbackWithAI(id: string, aiSummary: string): Promise<void>;
  getAllFeedback(): Promise<Feedback[]>;
  getFeedbackByAppointment(appointmentId: string): Promise<Feedback | undefined>;

  // Email log methods
  createEmailLog(params: { appointmentId: string; status: string; errorMessage?: string }): Promise<EmailLog>;
  
  // Appointment scheduling methods
  getAppointmentsDueForEmail(): Promise<Appointment[]>;

  // Settings methods
  getSettings(): Promise<Settings | undefined>;
  updateSettings(settingsData: InsertSettings): Promise<Settings>;

  // Dashboard stats
  getDashboardStats(): Promise<{
    totalRequests: number;
    fiveStarCount: number;
    feedbackCount: number;
    averageRating: number;
  }>;
  getRatingTrend(days: number): Promise<Array<{ date: string; rating: number }>>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const result = await db.insert(appointments).values(appointment).returning();
    return result[0];
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const result = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1);
    return result[0];
  }

  async getAllAppointments(): Promise<Appointment[]> {
    const result = await db.select().from(appointments).orderBy(desc(appointments.createdAt));
    return result;
  }

  async getPendingAppointments(): Promise<Appointment[]> {
    const now = new Date();
    const result = await db
      .select()
      .from(appointments)
      .where(
        and(
          eq(appointments.emailSent, false),
          sql`${appointments.appointmentDate} <= ${now}`
        )
      );
    return result;
  }

  async markEmailSent(id: string): Promise<void> {
    await db
      .update(appointments)
      .set({ emailSent: true, emailSentAt: new Date() })
      .where(eq(appointments.id, id));
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const result = await db.insert(feedback).values(feedbackData).returning();
    return result[0];
  }

  async updateFeedbackWithAI(id: string, aiSummary: string): Promise<void> {
    await db
      .update(feedback)
      .set({ aiSummary })
      .where(eq(feedback.id, id));
  }

  async getAllFeedback(): Promise<Feedback[]> {
    const result = await db.select().from(feedback).orderBy(desc(feedback.submittedAt));
    return result;
  }

  async getFeedbackByAppointment(appointmentId: string): Promise<Feedback | undefined> {
    const result = await db
      .select()
      .from(feedback)
      .where(eq(feedback.appointmentId, appointmentId))
      .limit(1);
    return result[0];
  }

  async createEmailLog(params: {
    appointmentId: string;
    status: string;
    errorMessage?: string;
  }): Promise<EmailLog> {
    // Get the appointment to fetch the recipient email
    const appointment = await this.getAppointment(params.appointmentId);
    if (!appointment) {
      throw new Error(`Appointment ${params.appointmentId} not found`);
    }
    
    const result = await db
      .insert(emailLogs)
      .values({
        appointmentId: params.appointmentId,
        recipient: appointment.customerEmail,
        status: params.status,
        errorMessage: params.errorMessage,
      })
      .returning();
    return result[0];
  }

  async getAppointmentsDueForEmail(): Promise<Appointment[]> {
    const now = new Date();
    
    // Find appointments where:
    // 1. scheduledEmailDate is in the past (due to send)
    // 2. Either no email log exists OR only failed attempts exist (no successful send)
    const result = await db
      .select()
      .from(appointments)
      .leftJoin(
        emailLogs, 
        and(
          eq(appointments.id, emailLogs.appointmentId),
          eq(emailLogs.status, 'sent')
        )
      )
      .where(
        and(
          sql`${appointments.scheduledEmailDate} <= ${now}`,
          sql`${emailLogs.id} IS NULL` // No successful email sent yet
        )
      );
    
    return result.map(row => row.appointments);
  }

  async getSettings(): Promise<Settings | undefined> {
    const result = await db.select().from(settings).limit(1);
    return result[0];
  }

  async updateSettings(settingsData: InsertSettings): Promise<Settings> {
    const existing = await this.getSettings();
    
    if (existing) {
      const result = await db
        .update(settings)
        .set({ ...settingsData, updatedAt: new Date() })
        .where(eq(settings.id, existing.id))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(settings).values(settingsData).returning();
      return result[0];
    }
  }

  async getDashboardStats(): Promise<{
    totalRequests: number;
    fiveStarCount: number;
    feedbackCount: number;
    averageRating: number;
  }> {
    const allFeedback = await db.select().from(feedback);
    
    const totalRequests = await db.select({ count: sql<number>`count(*)` }).from(appointments);
    const fiveStarReviews = allFeedback.filter((f: Feedback) => f.rating === 5);
    const oneTo4StarReviews = allFeedback.filter((f: Feedback) => f.rating >= 1 && f.rating <= 4);
    
    const totalRating = allFeedback.reduce((sum: number, f: Feedback) => sum + f.rating, 0);
    const averageRating = allFeedback.length > 0 ? totalRating / allFeedback.length : 0;

    return {
      totalRequests: Number(totalRequests[0].count),
      fiveStarCount: fiveStarReviews.length,
      feedbackCount: oneTo4StarReviews.length,
      averageRating: Number(averageRating.toFixed(1)),
    };
  }

  async getRatingTrend(days: number): Promise<Array<{ date: string; rating: number }>> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const feedbackData = await db
      .select()
      .from(feedback)
      .where(gte(feedback.submittedAt, startDate))
      .orderBy(feedback.submittedAt);

    const groupedByDate = feedbackData.reduce((acc: Record<string, { total: number; count: number }>, item: Feedback) => {
      const date = item.submittedAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { total: 0, count: 0 };
      }
      acc[date].total += item.rating;
      acc[date].count += 1;
      return acc;
    }, {} as Record<string, { total: number; count: number }>);

    return Object.entries(groupedByDate).map(([date, data]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rating: Number((data.total / data.count).toFixed(1)),
    }));
  }
}

export const storage = new DbStorage();
