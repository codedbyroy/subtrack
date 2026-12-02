import Fastify from "fastify";
import cookie from "@fastify/cookie";
import { authRoutes } from "./routes/auth";

const app = Fastify({ logger: true });

app.register(cookie);
app.register(authRoutes);

app.get("/health", async () => ({ ok: true }));

app.listen({ port: Number(process.env.PORT ?? 3001), host: "0.0.0.0" }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
