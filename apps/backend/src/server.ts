import fastifyCors from "@fastify/cors";
import Fastify, { type FastifyInstance, type FastifyReply } from "fastify";
import { ApiError, fromFrameworkError, getErrorResponse } from "./errors.js";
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
    frameworkErrors: (_error, _request, reply) => {
      sendError(reply, new ApiError(400, "Bad request."));
    },
    clientErrorHandler: (error, socket) => {
      const tooLarge = (error as NodeJS.ErrnoException).code === "HPE_HEADER_OVERFLOW";
      const body = JSON.stringify({
        error: tooLarge ? "Request header fields too large." : "Bad request.",
      });
      if (!socket.writable) {
        socket.destroy();
        return;
      }
      socket.end(
        [
          `HTTP/1.1 ${tooLarge ? "431 Request Header Fields Too Large" : "400 Bad Request"}`,
          "Content-Type: application/json; charset=utf-8",
          `Content-Length: ${Buffer.byteLength(body)}`,
          "Connection: close",
          "",
          body,
        ].join("\r\n"),
      );
    },
  });

  app.removeContentTypeParser("text/plain");
  app.removeContentTypeParser("application/json");
  app.addContentTypeParser("application/json", { parseAs: "buffer" }, (request, body, done) => {
    try {
      done(null, parseUtf8Json(request.headers["content-type"], body as Buffer));
    } catch (error) {
      done(error as Error, undefined);
    }
  });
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

const UTF8_ONLY = new ApiError(415, "Request body must be UTF-8 encoded JSON.");
const utf8 = new TextDecoder("utf-8", { fatal: true });

function parseUtf8Json(contentType: string | undefined, body: Buffer): unknown {
  const charset = /;\s*charset\s*=\s*"?([^";\s]+)/i.exec(contentType ?? "")?.[1]?.toLowerCase();
  if (charset !== undefined && charset !== "utf-8" && charset !== "utf8") {
    throw UTF8_ONLY;
  }

  let text: string;
  try {
    text = utf8.decode(body);
  } catch {
    throw new ApiError(400, "Request body must be UTF-8 encoded JSON.");
  }

  if (text.trim().length === 0) {
    throw new ApiError(400, "Request body must be valid JSON.");
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
}

function sendError(reply: FastifyReply, error: unknown): FastifyReply {
  const errorResponse = getErrorResponse(error);
  return reply.code(errorResponse.status).send({ error: errorResponse.error });
}
