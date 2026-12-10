# Dependabot Counter

A minimalist Manifest V3 Chrome extension written in TypeScript that injects inline SVG counters for open pull requests and open Dependabot alerts below repository visibility labels on GitHub's `?tab=repositories` view.

![image](./public/Screenshot_20261210_125812.png)

## Features

- **Inline Repository Metrics:** Displays counts for:
  - **Open Pull Requests** (GitHub pull-request icon)
  - **Total Open Dependabot Alerts** (shield icon)
  - **High / Critical Alerts** (highlighted in red when `> 0`)
  - **Medium / Moderate Alerts** (highlighted in amber/yellow when `> 0`)
- **Hover Tooltips:** Each metric displays a descriptive tooltip on hover.
- **Clean Layout Placement:** Positioned below the repository's visibility/status label (`Public`, `Private`, `Archived`) without shifting existing row badges.
- **Local Caching:** Caches per-repository counts in `chrome.storage.local` with a 10-minute TTL to reduce repeated GitHub API calls.
- **Popup Token & Cache Controls:** Save or remove your GitHub Personal Access Token, clear cached repository counts, open the token creation page, and immediately reset/rescan active GitHub tabs.

## Token Setup

A token is optional for public repositories (subject to unauthenticated GitHub API rate limits) and recommended for private repositories or higher rate limits.

### Classic Token (`ghp_...`)

- Go to **GitHub -> Settings -> Developer settings -> Personal access tokens -> Tokens (classic)**.
- Select the `repo` and `security_events` scopes.
- Generate the token and paste it into the extension popup.

### Fine-Grained Token (`github_pat_...`)

- Go to **GitHub -> Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens**.
- Select the target repository owner/repositories.
- Grant **Read access** to **Pull requests** and **Dependabot alerts** (**Metadata** is enabled automatically).

## Build & Install Locally

- Install dependencies:

  ```bash
  pnpm install
  ```

- Compile TypeScript into `dist/`:

  ```bash
  pnpm build
  ```

- Open `chrome://extensions` in Chrome, enable **Developer mode**, click **Load unpacked**, and select the project root folder.

- Visit a GitHub repositories tab (for example, `https://github.com/<username>?tab=repositories`).

## Packaging a Release

To build the TypeScript output and bundle only the runtime extension files (`manifest.json`, `popup.html`, `dist/`, and `icons/` if present) into `release/dependabot-counter-v<version>.zip`:

```bash
pnpm run package
```

The archive version is read automatically from `manifest.json`.

## Privacy

Your GitHub token and cached repository statistics are stored locally via `chrome.storage.local` and are only used to query `https://api.github.com` for pull request and Dependabot alert counts.
