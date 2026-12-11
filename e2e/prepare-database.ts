import { ensureTestDatabase } from "../apps/backend/test/support/test-database.js";
import { E2E } from "./environment.js";

process.env.TEST_DATABASE_URL = E2E.databaseUrl;
await ensureTestDatabase();
