# Techanism Pages & Tools

HTML pages and embed tools for Techanism / Income Mavericks.

## Contents

| File | Description |
|------|-------------|
| `Techanisms - Business Automation Page.html` | Business automation landing page |
| `IM - Usage Costs.html` | Standalone usage pricing calculator |
| `IM - Usage Costs - Embed.html` | Embeddable version for CMS / website builders |
| `build-embed.js` | Builds the embed file from the standalone calculator |

## Usage costs embed

Edit `IM - Usage Costs.html`, then regenerate the embed:

```bash
node build-embed.js
```

This writes `IM - Usage Costs - Embed.html` — copy that HTML into your page builder or CMS.

Width is controlled in the source CSS (`--content-w` and `--content-max` in `:root`).

## Preview

Open any `.html` file directly in a browser — no build step required except for the embed variant.
