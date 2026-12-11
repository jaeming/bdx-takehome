export const E2E = {
  apiPort: 3101,
  frontendPort: 3100,
  apiUrl: "http://localhost:3101",
  frontendUrl: "http://localhost:3100",
  databaseUrl:
    process.env.E2E_DATABASE_URL ??
    "postgres://palindrome:palindrome@localhost:55432/palindrome_e2e_test",
} as const;
