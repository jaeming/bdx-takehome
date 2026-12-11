import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig } from "eslint/config";
import lit from "eslint-plugin-lit";
import globals from "globals";
import tseslint from "typescript-eslint";
import noComments from "./eslint-rules/no-comments.js";

export default defineConfig(
  {
    ignores: [
      "**/dist/",
      "**/dist-e2e/",
      "**/node_modules/",
      "test-results/",
      "playwright-report/",
      ".claude/",
    ],
  },
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedInlineConfigs: "error",
    },
    plugins: {
      local: { rules: { "no-comments": noComments } },
    },
    rules: {
      "local/no-comments": "error",
    },
  },
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ["apps/frontend/src/**/*.ts"],
    extends: [lit.configs["flat/recommended"]],
    languageOptions: { globals: globals.browser },
    rules: {
      "@typescript-eslint/unbound-method": "off",
    },
  },
  {
    files: ["apps/backend/**/*.ts"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["e2e/**/*.ts"],
    languageOptions: { globals: globals.node },
    rules: {
      "no-empty-pattern": ["error", { allowObjectPatternsAsParameters: true }],
    },
  },
  {
    files: ["e2e/**/*.spec.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@playwright/test",
              message:
                "Import test and expect from ./fixtures.js so every spec gets the database reset and the console guard.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.jsx"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  {
    files: ["**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
  prettier,
);
