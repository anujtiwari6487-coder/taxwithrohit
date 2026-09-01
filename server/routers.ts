import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createLead, getDb, listLeads } from "./db";
import { storagePut } from "./storage";
import { Buffer } from "node:buffer";
import { documents, leads, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const leadInput = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(255),
  phone: z.string().trim().min(7, "Please enter a valid contact number").max(32),
  email: z.string().trim().email("Please enter a valid email address").max(320).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please enter at least 10 characters").max(5000),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  leads: router({
    create: publicProcedure.input(leadInput).mutation(async ({ input }) => {
      const leadId = await createLead({
        name: input.name,
        phone: input.phone,
        email: input.email || null,
        message: input.message,
        status: "new",
      });
      return { success: true as const, leadId };
    }),
    list: adminProcedure.query(async () => listLeads()),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number(), status: z.enum(["new", "contacted", "resolved"]) }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.update(leads).set({ status: input.status }).where(eq(leads.id, input.id));
        return { success: true };
      }),
    assign: adminProcedure
      .input(z.object({ leadId: z.number(), caId: z.number().nullable() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        if (input.caId) {
          const ca = await db.select().from(users).where(eq(users.id, input.caId)).limit(1);
          if (!ca[0] || ca[0].role !== "ca") throw new Error("Target user is not a CA");
        }

        await db.update(leads).set({ assignedTo: input.caId }).where(eq(leads.id, input.leadId));
        return { success: true };
      }),
    caList: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return db.select().from(users).where(eq(users.role, "ca"));
    }),
    myLeads: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "ca") throw new Error("Unauthorized");
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return db.select().from(leads).where(eq(leads.assignedTo, ctx.user.id));
    }),
    caUpdateStatus: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["new", "contacted", "resolved"]) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "ca") throw new Error("Unauthorized");
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const lead = await db.select().from(leads).where(eq(leads.id, input.id)).limit(1);
        if (!lead[0] || lead[0].assignedTo !== ctx.user.id) throw new Error("Lead not assigned to you");

        await db.update(leads).set({ status: input.status }).where(eq(leads.id, input.id));
        return { success: true };
      }),
  }),
  docs: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      if (ctx.user.role === "admin" || ctx.user.role === "ca") {
        return db.select().from(documents);
      }
      return db.select().from(documents).where(eq(documents.userId, ctx.user.id));
    }),
    upload: protectedProcedure
      .input(z.object({ name: z.string(), base64: z.string(), contentType: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const buffer = Buffer.from(input.base64, "base64");
        const relKey = `user-${ctx.user.id}/docs/${input.name}`;
        const { key, url } = await storagePut(relKey, buffer, input.contentType);

        await db.insert(documents).values({
          userId: ctx.user.id,
          name: input.name,
          url: url,
          fileKey: key,
          status: "pending",
        });
        return { success: true, url };
      }),
    updateStatus: protectedProcedure
      .input(z.object({ id: z.number(), status: z.enum(["pending", "reviewed", "accepted", "rejected"]) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin" && ctx.user.role !== "ca") throw new Error("Unauthorized");
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.update(documents).set({ status: input.status }).where(eq(documents.id, input.id));
        return { success: true };
      }),
  }),
  user: router({
    signup: protectedProcedure
      .input(z.object({ role: z.enum(["customer", "ca"]) }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db.update(users).set({ role: input.role }).where(eq(users.id, ctx.user.id));
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
