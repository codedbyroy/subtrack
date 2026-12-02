import { FastifyReply, FastifyRequest } from "fastify";
import { verifyToken } from "./jwt";

declare module "fastify" { interface FastifyRequest { userId: string } }
export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const match = /^Bearer (\S+)$/.exec(request.headers.authorization ?? "");
  try {
    if (!match) throw new Error("Missing token");
    request.userId = verifyToken(match[1], "access").sub;
  } catch { return reply.code(401).send({ error: "Unauthorized" }); }
}
