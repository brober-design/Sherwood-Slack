#!/usr/bin/env node
/**
 * Quick checks for Sherwood Slack bot setup.
 * Run: node scripts/check-slack-setup.js  (or npm run check)
 */
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { WebClient } from "@slack/web-api";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
dotenv.config({ path: join(root, ".env") });

const ok = (msg) => console.log("  ✅", msg);
const fail = (msg) => console.log("  ❌", msg);
const warn = (msg) => console.log("  ⚠️", msg);
const section = (title) => console.log("\n" + title);

let allGood = true;

section("1. Tokens loaded & correct type");
const appToken = process.env.SLACK_APP_TOKEN?.trim();
const botToken = process.env.SLACK_BOT_TOKEN?.trim();

if (!appToken) {
  fail("SLACK_APP_TOKEN is missing or empty");
  allGood = false;
} else if (!appToken.startsWith("xapp-")) {
  fail("SLACK_APP_TOKEN must start with xapp- (app-level token). Got: " + appToken.slice(0, 12) + "...");
  allGood = false;
} else {
  ok("SLACK_APP_TOKEN set and starts with xapp-");
}

if (!botToken) {
  fail("SLACK_BOT_TOKEN is missing or empty");
  allGood = false;
} else if (!botToken.startsWith("xoxb-")) {
  fail("SLACK_BOT_TOKEN must start with xoxb- (bot token). Got: " + botToken.slice(0, 12) + "...");
  allGood = false;
} else {
  ok("SLACK_BOT_TOKEN set and starts with xoxb-");
}

if (appToken === "xapp-your-app-token-here" || botToken === "xoxb-your-bot-token-here") {
  fail("Still using placeholder tokens in .env — replace with real tokens from Slack.");
  allGood = false;
}

section("2. Bot token accepted by Slack (auth.test)");
if (botToken?.startsWith("xoxb-") && !botToken.includes("your-")) {
  try {
    const web = new WebClient(botToken);
    const auth = await web.auth.test();
    ok("Slack accepted the bot token. Bot/user: " + (auth.user || auth.bot_id || "OK"));
  } catch (err) {
    fail("Slack rejected the bot token: " + (err.data?.error || err.message));
    if (err.data?.error === "invalid_auth") {
      warn("→ Reinstall app (OAuth → Reinstall) and copy the new Bot User OAuth Token into .env");
    }
    allGood = false;
  }
} else {
  warn("Skipped (tokens missing or placeholders)");
}

section("3. Node & deps");
const nodeVersion = process.version;
const major = parseInt(process.versions.node.split(".")[0], 10);
if (major >= 16) {
  ok("Node " + nodeVersion + " (16+ required)");
} else {
  fail("Node " + nodeVersion + " — need Node 16+");
  allGood = false;
}

section("4. Manual checks (do these in Slack / browser)");
console.log("  • App installed / scopes: If you changed scopes, OAuth & Permissions → Reinstall to Workspace");
console.log("  • App-level token scope: Socket Mode → App-Level Token must include connections:write");
console.log("  • Socket Mode: Slack App → Socket Mode → Enabled");
console.log("  • Bot in channel: In a channel run /invite @YourBotName so app_mention works");
console.log("  • Event subscriptions: Subscribe to bot event app_mention (and message.im if you use DMs)");
console.log("  • Process running: Start with npm start and confirm you see: ⚡️ Sherwood Slack app running (Socket Mode)");
console.log("  • Firewall: If on corporate network, ensure outbound WebSocket (wss:) is allowed");

section("Summary");
if (allGood) {
  ok("Automated checks passed. Complete the manual checks above and run npm start.");
} else {
  fail("Some checks failed. Fix the ❌ items above, then run this script again.");
  process.exit(1);
}
