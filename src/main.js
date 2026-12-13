
import {
  AiConnect,
  WEB_ACCOUNT_NAMES,
  runConversation,
  finalAnswer,
} from '@tensorpass/aiconnect';

import { finishSignIn } from '@tensorpass/aiconnect/callback';

finishSignIn();

// 1. Sample help-center articles.
const ARTICLES = [
  {
    title: 'Refunds',
    keywords: ['refund', 'return', 'money', 'back'],
    text: 'You can request a refund within 30 days if the item is unused. Open Orders, choose the order, then Request refund.'
  },
  {
    title: 'Shipping',
    keywords: ['shipping', 'delivery', 'deliver', 'tracking', 'track', 'arrive'],
    text: 'Standard shipping takes 3 to 7 business days. You get a tracking link by email once the order ships.'
  },
  {
    title: 'Account help',
    keywords: ['account', 'password', 'reset', 'login', 'forgot'],
    text: 'To reset your password, choose Forgot password on the sign in page. A reset link is emailed within a few minutes.'
  },
];

// 2. Tools available to the AI assistant.
const tools = {
  async listTools() {
    return [
      {
        name: 'search_help_articles',
        description: 'Search the help center for relevant articles.',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'What the customer is asking about'
            }
          },
          required: ['query'],
        },
      },
      {
        name: 'create_support_ticket',
        description: 'Create a simulated demo ticket ONLY after the customer has explicitly agreed to create one.',
        inputSchema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: 'A short summary of the problem'
            }
          },
          required: ['summary'],
        },
      },
    ];
  },

  async callTool(name, args) {
    // Search available help-center articles.
    if (name === 'search_help_articles') {
      const stopWords = new Set([
        'the', 'and', 'for', 'you', 'how', 'what',
        'does', 'can', 'get', 'my', 'is', 'to', 'a',
        'do', 'i', 'me', 'it', 'this', 'that', 'with',
        'on', 'in', 'of', 'please', 'help'
      ]);

      // Normalize simple plural forms.
      const normalizeWord = (word) => {
        if (word.endsWith('ies') && word.length > 4) {
          return word.slice(0, -3) + 'y';
        }

        if (word.endsWith('s') && word.length > 3) {
          return word.slice(0, -1);
        }

        return word;
      };

      const words = [
        ...new Set(
          String(args.query || '')
            .toLowerCase()
            .split(/\W+/)
            .filter(word => word.length > 2 && !stopWords.has(word))
            .map(normalizeWord)
        )
      ];

      const results = ARTICLES.map(article => {
        const titleWords = article.title
          .toLowerCase()
          .split(/\W+/)
          .map(normalizeWord);

        const bodyWords = article.text
          .toLowerCase()
          .split(/\W+/)
          .map(normalizeWord);

        // Extra search words (synonyms) that people may use for this topic.
        const keywordWords = (article.keywords || []).map(normalizeWord);

        const score = words.reduce((total, word) => {
          if (titleWords.includes(word) || keywordWords.includes(word)) return total + 3;
          if (bodyWords.includes(word)) return total + 1;
          return total;
        }, 0);

        return { article, score };
      })
        .filter(result => result.score >= 2)
        .sort((a, b) => b.score - a.score);

      if (results.length === 0) {
        return 'No matching help articles found.';
      }

      return results
        .slice(0, 2)
        .map(({ article }) => article.title + ': ' + article.text)
        .join('\n\n');
    }

    // Create a simulated support ticket.
    if (name === 'create_support_ticket') {
      const id = 'T-' + Math.floor(1000 + Math.random() * 9000);

      return (
        'DEMO ONLY: Simulated ticket ' + id +
        ' created: ' + args.summary +
        '. No real support request was submitted.'
      );
    }

    return 'Unknown tool: ' + name;
  },
};

// 3. Connect to the visitor's own AI account.
const client = new AiConnect({
  openRouterModel: 'openrouter/free'
});

// 4. Assistant instructions.
let messages = [
  {
    role: 'system',
    content: `You are a friendly and professional help center assistant.

Follow these rules strictly:

1. Search the help articles before answering customer questions.
2. Base all answers strictly on information returned by the search tool.
3. Never invent policies, procedures, timelines, guarantees, or support response times.
4. Never claim that a real support team will contact the customer.
5. Never include unrelated help articles.
6. If no relevant article solves the problem, explain that the available help articles do not cover it.
7. Offer to create a simulated support ticket, but DO NOT call create_support_ticket until the customer explicitly agrees.
8. Only create a ticket after the customer clearly confirms they want one.
9. After creating a ticket, explain that it is a simulation and no real support request was submitted.
10. Never suggest that a real response or action will follow a simulated ticket.
11. If you do not know something, say so rather than guessing.
12. Keep responses short, clear, and professional.`
  }
];

// 5. Get the interface elements.
const statusEl = document.getElementById('status');
const connectEl = document.getElementById('connect');
const logEl = document.getElementById('log');
const form = document.getElementById('form');
const input = document.getElementById('question');
const send = document.getElementById('send');

// 6. Display messages in the chat.
function line(cls, text) {
  const div = document.createElement('div');
  div.className = 'msg ' + cls;
  div.textContent = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
  return div;
}

// 7. Display the AI connection status.
function render(state) {
  connectEl.replaceChildren();
  const ready = state.status === 'connected';

  input.disabled = !ready;
  send.disabled = !ready;

  if (ready) {
    statusEl.textContent =
      'Connected to ' +
      state.providerName +
      (state.model ? ' (' + state.model + ')' : '');
    return;
  }

  if (state.status === 'error') {
    statusEl.textContent = 'Connection problem: ' + state.message;
  } else if (state.status === 'signingIn') {
    statusEl.textContent = 'Signing in...';
  } else {
    statusEl.textContent = 'Connect an AI account to start.';
  }

  if (state.status === 'disconnected') {
    addButton('Connect AI Wallet', () => client.connect());
  }

  if (state.status === 'noWallet' || state.status === 'error') {
    for (const id of client.webAccounts) {
      addButton(
        'Sign in with ' + WEB_ACCOUNT_NAMES[id],
        () => client.signIn(id)
      );
    }
  }
}

// 8. Create connection buttons.
function addButton(label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  connectEl.appendChild(button);
}

// 9. Listen for connection updates.
client.subscribe(render);
render(client.state);

// 10. Handle customer questions.
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const state = client.state;

  if (!text || state.status !== 'connected') return;

  input.value = '';
  send.disabled = true;

  line('user', 'You: ' + text);
  messages.push({ role: 'user', content: text });

  const answer = line('', '');

  try {
    messages = await runConversation({
      session: state.session,
      messages,
      tools,
      maxSteps: 6,

      onText: (delta) => {
        answer.textContent += delta;
      },

      onToolCall: (call) => {
        line(
          'tool',
          'Tool: ' +
          call.name +
          '(' +
          JSON.stringify(call.arguments) +
          ')'
        );
      },
    });

    const final = finalAnswer(messages);

    if (final && !answer.textContent) {
      answer.textContent = final.content;
    }
  } catch (error) {
    answer.textContent =
      'Sorry, something went wrong: ' +
      (error && error.message ? error.message : error);
  } finally {
    send.disabled = client.state.status !== 'connected';
  }
});
