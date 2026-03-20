import { afterEach, expect, it, vi } from "vitest";

const canMockModules = typeof vi.resetModules === "function";

if (typeof Bun === "undefined" && canMockModules) {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    vi.doUnmock("@/server/prisma/client");
  });

  it("uses in-memory repository when SLEEP_REPOSITORY_DRIVER is in-memory", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("SLEEP_REPOSITORY_DRIVER", "in-memory");

    const getPrismaClient = vi.fn(() => {
      throw new Error("Prisma should not be initialized");
    });

    vi.doMock("@/server/prisma/client", () => ({
      getPrismaClient,
    }));

    const repository = await import("@/server/repositories/session-repository");

    await expect(repository.listSessions()).resolves.toEqual([]);
    expect(getPrismaClient).not.toHaveBeenCalled();
  });
}
