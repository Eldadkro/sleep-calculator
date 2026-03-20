import { afterEach, beforeEach } from "vitest";

import { resetRepositoryForTests } from "@/server/repositories/session-repository";

beforeEach(() => {
  resetRepositoryForTests();
});

afterEach(() => {
  resetRepositoryForTests();
});
