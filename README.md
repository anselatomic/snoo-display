# snoo-display

Display data from Reddit (Snoo).

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in your Reddit credentials:

```bash
cp .env.example .env.local
```

You need a Reddit "script" type app. Create one at https://www.reddit.com/prefs/apps — set the redirect URI to `http://localhost:3000`.

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Description |
|---|---|
| `REDDIT_CLIENT_ID` | OAuth client ID from your Reddit app |
| `REDDIT_CLIENT_SECRET` | OAuth client secret from your Reddit app |
| `REDDIT_USERNAME` | Your Reddit username |
| `REDDIT_PASSWORD` | Your Reddit password |
