# Sherwood Slack Bot

Sherwood is **its own separate Slack app** — a standalone bot (not part of another product). It’s powered by OpenAI and responds to @mentions in Slack.

## Features

- Responds to `@sherwood` mentions in Slack channels
- Direct and factual responses
- Asks clarifying questions when needed
- Can extract brand colors from uploaded PDF decks

## Prerequisites

- Node.js (v16 or higher)
- A Slack workspace with admin access
- OpenAI API key

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure the Slack App (Sherwood only)

Create one Slack app just for Sherwood; it doesn’t share an app with anything else.

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click **Create New App** → **From scratch**
3. Name it **Sherwood** and select your workspace
4. Navigate to **Socket Mode** and enable it
5. Generate an App-Level Token with `connections:write` scope (this is your `SLACK_APP_TOKEN`)
6. Navigate to **OAuth & Permissions**:
   - Add the following Bot Token Scopes:
     - `app_mentions:read`
     - `chat:write`
   - Install the app to your workspace
   - Copy the Bot User OAuth Token (this is your `SLACK_BOT_TOKEN`)
7. Navigate to **Event Subscriptions**:
   - Enable Events
   - Subscribe to bot events: `app_mention`

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your credentials in `.env`:
   ```
   SLACK_BOT_TOKEN=xoxb-your-actual-bot-token
   SLACK_APP_TOKEN=xapp-your-actual-app-token
   OPENAI_API_KEY=sk-your-actual-openai-key
   ```

### 4. Run the Bot

Development mode (with TypeScript):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

## Usage

In any Slack channel where Sherwood is added:

```
@sherwood What are the brand colors in this deck?
```

The bot will respond directly and factually, asking clarifying questions if needed.

## Project Structure

```
sherwood-slack/
├── index.js                  # Main app (Socket Mode + OpenAI)
├── scripts/
│   └── check-slack-setup.js  # npm run check
├── package.json
├── tsconfig.json
├── .env                      # Your tokens (not in git)
├── .env.example
├── .gitignore
└── README.md
```

## Troubleshooting

- **Bot not responding**: Ensure Socket Mode is enabled and your tokens are correct
- **Permission errors**: Check that all required OAuth scopes are added
- **TypeScript errors**: Run `npm install` to ensure all dev dependencies are installed

## License

ISC
