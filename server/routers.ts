import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createLead, getDb, listLeads } from "./db";
import { leads, users } from "../drizzle/schema";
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
