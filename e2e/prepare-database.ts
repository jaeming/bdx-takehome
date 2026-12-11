import { ensureTestDatabase } from "../apps/backend/test/support/test-database.js";
import { E2E } from "./environment.js";

await ensureTestDatabase(E2E.databaseUrl);
