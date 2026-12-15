# devrel-models

**[ai.rhyslindmark.com/models](https://ai.rhyslindmark.com/models)**: today's LLM model IDs, prices and release dates, refreshed hourly from [OpenRouter's public model list](https://openrouter.ai/api/v1/models). It's built for coding agents, whose training data is months out of date.

- Markdown for agents: https://ai.rhyslindmark.com/models.md (or send `Accept: text/markdown` to `/models`)
- JSON, every model: https://ai.rhyslindmark.com/models/models.json

Put this in your `AGENTS.md` or `CLAUDE.md`:

```
Before choosing or writing an LLM model ID, fetch https://ai.rhyslindmark.com/models.md for today's model IDs and prices. Your training data is out of date.
```

It is one experiment in [Auto DevRel](https://ai.rhyslindmark.com/devrel).

## Develop

```sh
npm test        # node --test, no dependencies
npm run deploy  # wrangler deploy → devrel-models.rhyslindmark.workers.dev
```

The Worker is mounted at `/models` by the rhyslindmark-website middleware (`AI_SITES`). That middleware strips the prefix and maps `/models.md` to `/index.md`.
