# Help Center Assistant (AI Connect demo)

A small help-center chat built with [`@tensorpass/aiconnect`](https://www.npmjs.com/package/@tensorpass/aiconnect).
The visitor connects their own AI account, and the AI answers questions by calling the site's tools.
The site pays nothing for the AI.

## What it does

- Connects to the visitor's AI account with `AiConnect` (AI Wallet, or a web sign in).
- Defines two tools: `search_help_articles` and `create_support_ticket`.
- Runs the conversation with `runConversation`, so the AI can call the tools and then answer.

## Run it

```bash
npm install
npm run dev
```

Open the local address, connect an AI account, and ask something like "How do I get a refund?".

## Build

```bash
npm run build
```

## Notes

- The help articles are sample text. Replace them with real content.
- The ticket tool is a simulation. It only returns a fake ticket number.
- Built from the package's public type definitions and README (version 0.1.22).

License: Apache-2.0
