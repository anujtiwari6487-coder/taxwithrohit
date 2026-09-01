import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const { getDb } = vi.hoisted(() => ({
  getDb: vi.fn(),
}));

vi.mock("./db", () => ({ getDb }));

import { appRouter } from "./routers";

function createContext(role: "user" | "customer" | "ca" = "user"): TrpcContext {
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

describe("user.signup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows a new user to select a valid role", async () => {
    const where = vi.fn().mockResolvedValue({ success: true });
    const set = vi.fn().mockReturnValue({ where });
    const update = vi.fn().mockReturnValue({ set });
    getDb.mockResolvedValue({ update });

    const caller = appRouter.createCaller(createContext("user"));
    const result = await caller.user.signup({ role: "customer" });

    expect(result).toEqual({ success: true });
    expect(update).toHaveBeenCalled();
    expect(set).toHaveBeenCalledWith({ role: "customer" });
  });

  it("rejects invalid role selection", async () => {
    const caller = appRouter.createCaller(createContext("user"));
    // @ts-expect-error - testing invalid input
    await expect(caller.user.signup({ role: "admin" })).rejects.toThrow();
  });
});
