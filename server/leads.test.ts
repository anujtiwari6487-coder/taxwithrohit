import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const { createLead, listLeads } = vi.hoisted(() => ({
  createLead: vi.fn(),
  listLeads: vi.fn(),
}));

vi.mock("./db", () => ({ createLead, listLeads }));

import { appRouter } from "./routers";

function createContext(role: "admin" | "user" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: "test@example.com",
      loginMethod: "test",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("leads.create", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createLead.mockResolvedValue(42);
  });

  it("maps a public form submission into the database fields", async () => {
    const caller = appRouter.createCaller(createContext());
    const result = await caller.leads.create({
      name: "Anuj Tiwari",
      phone: "+91 9125372503",
      email: "anujtiwari12387@gmail.com",
      message: "I need help with GST filing for my business.",
    });

    expect(result).toEqual({ success: true, leadId: 42 });
    expect(createLead).toHaveBeenCalledWith({
      name: "Anuj Tiwari",
      phone: "+91 9125372503",
      email: "anujtiwari12387@gmail.com",
      message: "I need help with GST filing for my business.",
      status: "new",
    });
  });

  it("rejects incomplete input before any database write", async () => {
    const caller = appRouter.createCaller(createContext());

    await expect(caller.leads.create({
      name: "A",
      phone: "123",
      email: "not-an-email",
      message: "short",
    })).rejects.toMatchObject({ code: "BAD_REQUEST" });

    expect(createLead).not.toHaveBeenCalled();
  });
});

describe("leads.list", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns mapped leads to an admin", async () => {
    const rows = [{ id: 1, name: "Anuj", phone: "+91 9125372503", email: null, message: "Hello", status: "new", createdAt: new Date() }];
    listLeads.mockResolvedValue(rows);

    const caller = appRouter.createCaller(createContext("admin"));
    await expect(caller.leads.list()).resolves.toEqual(rows);
  });

  it("blocks regular users from the lead list", async () => {
    const caller = appRouter.createCaller(createContext("user"));
    await expect(caller.leads.list()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(listLeads).not.toHaveBeenCalled();
  });
});
