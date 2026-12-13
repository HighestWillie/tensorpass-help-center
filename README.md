# Help Center Assistant (TensorPass AI Connect demo)

A small help-center chat built with [`@tensorpass/aiconnect`](https://www.npmjs.com/package/@tensorpass/aiconnect).
A visitor connects their **own** AI account, and that AI answers questions by calling tools the website provides.
The website pays nothing for the AI usage.

<!-- Live demo: add your deployed link here -->

## How it works

1. The page creates an `AiConnect` client. The visitor connects an AI account (AI Wallet, or a web sign in such as OpenRouter).
2. When the visitor asks a question, `runConversation()` sends it to the visitor's AI, along with two site tools.
3. The AI can call the tools, read the results, and then write the final answer, which the page displays.

### Tools

| Tool | What it does |
|---|---|
| `search_help_articles` | Searches a small set of sample help articles. Matches on titles, keywords (for example "delivery" or "money back") and article text. |
| `create_support_ticket` | **Simulation only.** Returns a fake ticket number. No real support request is created anywhere. |

The assistant is instructed to base answers only on what the search tool returns, and to create a (simulated) ticket only after the visitor clearly agrees.

## Limitations

- The help articles are **sample content** about a fictional store.
- Support tickets are **simulated**. The demo is not connected to any real help-desk platform.
- The page uses OpenRouter's free router model (`openrouter/free`), so answer quality and speed can vary and free usage may be rate limited.
- The search is simple word matching, not semantic search. A question that uses unrelated wording may find no article.
- There is no automated test suite yet.

## Run it locally

You need [Node.js](https://nodejs.org) (LTS).

```bash
npm install
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`), connect an AI account, and ask something like "How do I get a refund?".

## Build

```bash
npm run build
```

The production files are written to `dist/`.

## Tech stack

- JavaScript (ES modules)
- [Vite](https://vitejs.dev) 5
- `@tensorpass/aiconnect` 0.1.x

## Notes

`npm audit` reports two issues in `esbuild` and `vite`. They affect the **development server** only, not the built site. Fixing them needs a major upgrade to Vite, so it is left for a later update.

## License

Apache-2.0
