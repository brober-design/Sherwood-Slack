import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { App } from "@slack/bolt";
import { WebClient } from "@slack/web-api";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, ".env") });

const required = ["SLACK_BOT_TOKEN", "SLACK_APP_TOKEN"];
const missing = required.filter((key) => !process.env[key]?.trim());
if (missing.length) {
  console.error("Missing in .env:", missing.join(", "));
  console.error("Add them and try again. See .env.example for names.");
  process.exit(1);
}

const botToken = process.env.SLACK_BOT_TOKEN.trim();
const appToken = process.env.SLACK_APP_TOKEN.trim();

if (!botToken.startsWith("xoxb-") || !appToken.startsWith("xapp-")) {
  console.error("Invalid token format in .env:");
  if (!botToken.startsWith("xoxb-")) console.error("  SLACK_BOT_TOKEN should start with xoxb- (from OAuth & Permissions → Bot User OAuth Token)");
  if (!appToken.startsWith("xapp-")) console.error("  SLACK_APP_TOKEN should start with xapp- (from Socket Mode → App-Level Tokens)");
  process.exit(1);
}

if (botToken === "xoxb-your-bot-token-here" || appToken === "xapp-your-app-token-here") {
  console.error("You still have placeholder tokens in .env. Replace them with your real tokens from Slack.");
  console.error("  1. Open .env in this project (sherwood-slack/.env)");
  console.error("  2. SLACK_BOT_TOKEN: Slack app → OAuth & Permissions → copy 'Bot User OAuth Token'");
  console.error("  3. SLACK_APP_TOKEN: Slack app → Socket Mode → copy your App-Level Token");
  console.error("  4. Save .env and run npm start again");
  process.exit(1);
}

// Verify bot token before starting (catches invalid_auth early with a clear message)
const web = new WebClient(botToken);
try {
  const auth = await web.auth.test();
  console.log("Bot token OK:", auth.user ?? auth.bot_id);
} catch (err) {
  if (err.data?.error === "invalid_auth") {
    const len = botToken.length;
    const start = botToken.slice(0, 12);
    const end = botToken.slice(-4);
    console.error("SLACK_BOT_TOKEN was rejected by Slack (invalid_auth).");
    console.error(`→ Token in .env: length ${len}, starts "${start}...", ends "...${end}". Compare with Slack (no extra spaces/newlines).`);
    console.error("→ Get a fresh token: Slack app → OAuth & Permissions → Bot User OAuth Token");
    console.error("→ Reinstall the app to your workspace if you changed scopes, then copy the new token into .env");
  } else {
    console.error("Auth check failed:", err.message);
  }
  process.exit(1);
}

const app = new App({
  token: botToken,
  signingSecret: process.env.SLACK_SIGNING_SECRET?.trim(),
  socketMode: true,
  appToken: appToken,
});

app.event("message", async ({ event, client }) => {
  if (event.subtype) return;              // ignore bot messages, edits, etc
  if (event.channel_type !== "im") return;

  await client.chat.postMessage({
    channel: event.channel,
    text: `You said: ${event.text}`,
  });
});

(async () => {
  await app.start();
  console.log("⚡️ Bot is running");
})();
