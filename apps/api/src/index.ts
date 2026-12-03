import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import { authRoutes } from "./routes/auth";
import { reminderRoutes } from "./routes/reminders";
import { billingRoutes } from "./routes/billing";
import { itemRoutes } from "./routes/items";

const app = Fastify({ logger: true });

const frontendOrigin = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/+$/, "");
app.register(cors, { origin: frontendOrigin, credentials: true });
app.register(cookie);
app.register(authRoutes);
app.register(itemRoutes);
app.register(reminderRoutes);
app.register(billingRoutes);

app.get("/health", async () => ({ ok: true }));

app.listen({ port: Number(process.env.PORT ?? 4000), host: "0.0.0.0" }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
