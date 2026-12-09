import dotenv from "dotenv";
import http from "http";
import { Status } from "discord.js";
import { Bot } from "./bot/client";

(async () => {
  // [Environment]
  dotenv.config();
  console.log(`NODE_ENV: ${process.env.NODE_ENV || "development (default)"}`);

  if (process.env.BOT_TOKEN && process.env.BOT_CLIENT_ID) {
    console.log(
      `Environment variables loaded (using token/client ID from .env)\n`
    );
  } else if (
    (process.env.DISCORD_TOKEN_WIKISUBMISSION &&
      process.env.DISCORD_CLIENTID_WIKISUBMISSION) ||
    (process.env.DISCORD_TOKEN_WIKISUBMISSION &&
      process.env.DISCORD_CLIENTID_WIKISUBMISSION)
  ) {
    console.log(
      `Environment variables loaded (using WikiSubmission ${process.env.NODE_ENV === "production" ? "production" : "development"} credentials)\n`
    );
  } else {
    console.error(
      `Missing environment variables (BOT_TOKEN, BOT_CLIENT_ID) or (DISCORD_TOKEN_WIKISUBMISSION, DISCORD_CLIENTID_WIKISUBMISSION)`
    );
    process.exit(1);
  }

  if (
    !process.env.SUPABASE_URL ||
    (!process.env.SUPABASE_SERVICE_ROLE_KEY)
  ) {
    console.warn(
      `No Supabase credentials found (SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY). Pagination will use local cache only.`
    );
  }

  // [Server]
  // Health check for the host. Returns 503 until the gateway connection is
  // ready, and again whenever it drops, so the host can restart the bot.
  const server = http.createServer((req, res) => {
    const path = (req.url || "/").split("?")[0];

    if (req.method !== "GET" || (path !== "/" && path !== "/health")) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "not_found" }));
      return;
    }

    const client = Bot.client;
    const ready = client.isReady() && client.ws.status === Status.Ready;

    res.writeHead(ready ? 200 : 503, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: ready ? "ok" : "unavailable",
        discord: {
          ready,
          gateway_status: Status[client.ws.status],
          ping_ms: ready ? client.ws.ping : null,
          guilds: ready ? client.guilds.cache.size : null,
        },
        uptime_s: Math.round(process.uptime()),
      })
    );
  });

  server.listen(Number(process.env.PORT) || 8080);

  // [Bot]
  await Bot.instance.start();
})();
