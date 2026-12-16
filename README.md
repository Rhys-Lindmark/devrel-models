# devrel-models

**[ai.rhyslindmark.com/auto-devrel/models](https://ai.rhyslindmark.com/auto-devrel/models)**: today's LLM model IDs, prices and release dates, refreshed hourly from [OpenRouter's public model list](https://openrouter.ai/api/v1/models). It's built for coding agents, whose training data is months out of date.

- Markdown for agents: https://ai.rhyslindmark.com/auto-devrel/models.md (or send `Accept: text/markdown` to `/models`)
- JSON, every model: https://ai.rhyslindmark.com/auto-devrel/models/models.json

Put this in your `AGENTS.md` or `CLAUDE.md`:

```
Before choosing or writing an LLM model ID, fetch https://ai.rhyslindmark.com/auto-devrel/models.md for today's model IDs and prices. Your training data is out of date.
```

It is one experiment in [DevRelBot](https://ai.rhyslindmark.com/devrel-bot) (formerly Auto DevRel).

## Develop

```sh
npm test        # node --test, no dependencies
npm run deploy  # wrangler deploy → devrel-models.rhyslindmark.workers.dev
```

The Worker is mounted at `/auto-devrel/models` by the rhyslindmark-website middleware (`AI_SITES`). That middleware strips the prefix and maps `/auto-devrel/models.md` to `/index.md`.
