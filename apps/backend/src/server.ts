import fastifyCors from "@fastify/cors";
import Fastify, { type FastifyInstance, type FastifyReply } from "fastify";
import { fromFrameworkError, getErrorResponse } from "./errors.js";
import type { PalindromeRepository } from "./palindromes.js";
import { createPalindrome, listPalindromes } from "./palindromes.js";

interface PaginationQuery {
  page?: unknown;
  pageSize?: unknown;
}

export interface AppOptions {
  allowedOrigins: readonly string[];
  allowedHosts: readonly string[];
}

export function createApp(repository: PalindromeRepository, options: AppOptions): FastifyInstance {
  const app = Fastify({
    logger: false,
    bodyLimit: 16 * 1024,
  });

  app.removeContentTypeParser("text/plain");
  app.setErrorHandler((error, _request, reply) => sendError(reply, fromFrameworkError(error)));
  app.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: "Not found." }));

  const allowedHosts = new Set(options.allowedHosts.map((host) => host.toLowerCase()));
  app.addHook("onRequest", (request, reply, done) => {
    if (!allowedHosts.has(request.hostname.toLowerCase())) {
      void reply.code(403).send({ error: "Host not allowed." });
      return;
    }
    done();
  });

  void app.register(fastifyCors, {
    origin: [...options.allowedOrigins],
  });

  app.get("/", () => {
    return {
      name: "Palindrome API",
      frontend: "http://localhost:3000",
      endpoints: {
        health: "/health",
        palindromes: "/palindromes",
      },
    };
  });

  app.get("/health", async (_request, reply) => {
    try {
      await repository.ping();
      return { ok: true };
    } catch (error) {
      return sendError(reply, error);
    }
  });

  app.get("/palindromes", async (request, reply) => {
    try {
      return await listPalindromes(repository, request.query as PaginationQuery);
    } catch (error) {
      return sendError(reply, error);
    }
  });

  app.post("/palindromes", async (request, reply) => {
    try {
      const palindrome = await createPalindrome(repository, request.body);
      return reply.code(201).send(palindrome);
    } catch (error) {
      return sendError(reply, error);
    }
  });

  return app;
}

function sendError(reply: FastifyReply, error: unknown): FastifyReply {
  const errorResponse = getErrorResponse(error);
  return reply.code(errorResponse.status).send({ error: errorResponse.error });
}
