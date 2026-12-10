const BADGE_CLASS = 'df-repo-alert-counter';
const CACHE_TTL_MS = 10 * 60 * 1000;

function isRepositoriesTab(): boolean {
    return (
        new URLSearchParams(window.location.search).get('tab') ===
        'repositories'
    );
}

function isContextInvalidated(err: unknown): boolean {
    return String((err as Error)?.message || err).includes(
        'Extension context invalidated',
    );
}

async function safeStorageGet<T extends Record<string, unknown>>(
    keys: string | string[] | null,
): Promise<Partial<T>> {
    try {
        if (!chrome?.runtime?.id) return {};
        return (await chrome.storage.local.get(keys)) as Partial<T>;
    } catch (err) {
        if (isContextInvalidated(err)) return {};
        throw err;
    }
}

async function safeStorageSet(items: Record<string, unknown>): Promise<void> {
    try {
        if (!chrome?.runtime?.id) return;
        await chrome.storage.local.set(items);
    } catch (err) {
        if (!isContextInvalidated(err)) throw err;
    }
}

// function createSvgIcon(
//     paths: string[],
//     strokeColor = 'currentColor',
// ): SVGSVGElement {
//     const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
//     svg.setAttribute('viewBox', '0 0 16 16');
//     svg.setAttribute('width', '14');
//     svg.setAttribute('height', '14');
//     svg.setAttribute('fill', 'none');
//     svg.setAttribute('stroke', strokeColor);
//     svg.setAttribute('stroke-width', '1.5');
//     svg.setAttribute('stroke-linecap', 'round');
//     svg.setAttribute('stroke-linejoin', 'round');
//     svg.style.verticalAlign = '-2px';
//     svg.style.marginRight = '3px';

//     for (const d of paths) {
//         const path = document.createElementNS(
//             'http://www.w3.org/2000/svg',
//             'path',
//         );
//         path.setAttribute('d', d);
//         svg.appendChild(path);
//     }

//     return svg;
// }
function createSvgIcon(
    paths: string[],
    strokeColor = 'currentColor',
): SVGSVGElement {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', strokeColor);
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.style.verticalAlign = '-2px';
    svg.style.marginRight = '3px';

    for (const d of paths) {
        const path = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'path',
        );
        path.setAttribute('d', d);
        svg.appendChild(path);
    }

    return svg;
}
function renderCounterBadge(
    badge: HTMLElement,
    {
        pr = 0,
        sec = 0,
        high = 0,
        moderate = 0,
    }: Partial<Record<keyof RepoCounts, number | string>>,
): void {
    badge.replaceChildren();
    badge.style.display = 'flex';
    badge.style.alignItems = 'center';
    badge.style.gap = '8px';
    badge.style.marginTop = '4px';
    badge.style.marginLeft = '0';
    badge.style.fontSize = '12px';
    badge.style.color = '#8b949e';
    badge.style.fontWeight = '400';

    const items: Array<{
        value: number | string;
        title: string;
        color: string;
        paths: string[];
    }> = [
        {
            value: pr,
            title: `Open pull requests: ${pr}`,
            color: '#8b949e',
            paths: [
                // Left vertical stem connecting top-left and bottom-left nodes
                'M3.5 5.25v5.5',
                // Right line curving up from bottom-right node and pointing left into top-left
                'M12.5 10.75V6.5a2.5 2.5 0 0 0-2.5-2.5H7.25',
                // Left-pointing arrowhead
                'M9 2.25L7 4l2 1.75',
                // Top-left circle node
                'M3.5 2a1.625 1.625 0 1 0 0 3.25A1.625 1.625 0 0 0 3.5 2z',
                // Bottom-left circle node
                'M3.5 10.75a1.625 1.625 0 1 0 0 3.25 1.625 1.625 0 0 0 0-3.25z',
                // Bottom-right circle node
                'M12.5 10.75a1.625 1.625 0 1 0 0 3.25 1.625 1.625 0 0 0 0-3.25z',
            ],
        },
        {
            value: sec,
            title: `Total open Dependabot alerts: ${sec}`,
            color: '#8b949e',
            paths: ['M8 2l5 2v4c0 3.2-2.1 5.3-5 6-2.9-.7-5-2.8-5-6V4l5-2z'],
        },
        {
            value: high,
            title: `High / Critical Dependabot alerts: ${high}`,
            color: Number(high) > 0 ? '#f85149' : '#8b949e',
            paths: [
                'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2z',
                'M8 5v3.5',
                'M8 11h.01',
            ],
        },
        {
            value: moderate,
            title: `Medium / Moderate Dependabot alerts: ${moderate}`,
            color: Number(moderate) > 0 ? '#d29922' : '#8b949e',
            paths: [
                'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2z',
                'M8 5.5v3',
                'M8 11h.01',
            ],
        },
    ];

    items.forEach((item, idx) => {
        if (idx > 0) {
            const sep = document.createElement('span');
            sep.textContent = '·';
            sep.style.opacity = '0.5';
            badge.appendChild(sep);
        }

        const group = document.createElement('span');
        group.title = item.title;
        group.style.display = 'inline-flex';
        group.style.alignItems = 'center';
        group.style.color = item.color;
        group.style.cursor = 'default';

        const icon = createSvgIcon(item.paths, item.color);
        const num = document.createElement('span');
        num.textContent = String(item.value);

        group.append(icon, num);
        badge.appendChild(group);
    });
}

function findVisibilityAnchor(repoLink: HTMLAnchorElement): Element {
    const container =
        repoLink.closest('li') ??
        repoLink.closest('[data-testid="results-list"] > div') ??
        repoLink.parentElement?.parentElement ??
        repoLink.parentElement;

    if (container) {
        const labels = container.querySelectorAll<HTMLElement>('span, div, a');
        for (const el of labels) {
            if (
                el === repoLink ||
                el.contains(repoLink) ||
                el.classList.contains(BADGE_CLASS)
            ) {
                continue;
            }
            const text = el.textContent?.trim();
            if (
                text === 'Public' ||
                text === 'Private' ||
                text === 'Archived'
            ) {
                // Prefer the direct pill/badge element itself rather than a large wrapper
                if (el.children.length === 0) {
                    return el;
                }
            }
        }
    }

    return repoLink;
}

function getOrCreateBadge(repoLink: HTMLAnchorElement): HTMLSpanElement {
    const existing =
        repoLink.parentElement?.parentElement?.querySelector<HTMLSpanElement>(
            `.${BADGE_CLASS}`,
        );
    if (existing) return existing;

    const span = document.createElement('span');
    span.className = BADGE_CLASS;
    renderCounterBadge(span, { pr: '…', sec: '…', high: '…', moderate: '…' });

    const anchor = findVisibilityAnchor(repoLink);
    anchor.insertAdjacentElement('afterend', span);
    return span;
}

function parseOwnerRepo(
    repoLink: HTMLAnchorElement,
): { owner: string; repo: string } | null {
    const href = repoLink.getAttribute('href');
    if (!href) return null;
    const parts = href.replace(/^\/+|\/+$/g, '').split('/');
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
}

async function ghFetch(path: string, token?: string): Promise<Response> {
    const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(`https://api.github.com${path}`, { headers });
}

async function getRepoCounts(
    owner: string,
    repo: string,
    token?: string,
): Promise<RepoCounts> {
    const cacheKey = `repo_stats:${owner}/${repo}`;
    const cached =
        await safeStorageGet<Record<string, CachedRepoEntry>>(cacheKey);
    const entry = cached[cacheKey];

    if (entry && Date.now() - entry.timestamp < CACHE_TTL_MS) {
        return entry.data;
    }

    let prCount = 0;
    let moderate = 0;
    let high = 0;
    let secTotal = 0;

    const prRes = await ghFetch(
        `/repos/${owner}/${repo}/pulls?state=open&per_page=100`,
        token,
    );
    if (prRes.ok) {
        const prs = (await prRes.json()) as GitHubPull[];
        prCount = Array.isArray(prs) ? prs.length : 0;
    }

    const alertsRes = await ghFetch(
        `/repos/${owner}/${repo}/dependabot/alerts?state=open&per_page=100`,
        token,
    );
    if (alertsRes.ok) {
        const alerts = (await alertsRes.json()) as GitHubDependabotAlert[];
        if (Array.isArray(alerts)) {
            secTotal = alerts.length;
            for (const alert of alerts) {
                const sev = alert?.security_advisory?.severity;
                if (sev === 'medium' || sev === 'moderate') moderate += 1;
                if (sev === 'high' || sev === 'critical') high += 1;
            }
        }
    }

    const data: RepoCounts = { pr: prCount, sec: secTotal, moderate, high };
    await safeStorageSet({
        [cacheKey]: { timestamp: Date.now(), data } satisfies CachedRepoEntry,
    });
    return data;
}

async function scanRepositories(): Promise<void> {
    if (!isRepositoriesTab()) return;

    const { githubToken } = await safeStorageGet<{ githubToken: string }>(
        'githubToken',
    );
    const repoLinks = document.querySelectorAll<HTMLAnchorElement>(
        'a[itemprop="name codeRepository"]',
    );

    for (const link of repoLinks) {
        if (link.dataset.dfProcessed === '1') continue;
        link.dataset.dfProcessed = '1';

        const parsed = parseOwnerRepo(link);
        if (!parsed) continue;

        const badge = getOrCreateBadge(link);
        try {
            const counts = await getRepoCounts(
                parsed.owner,
                parsed.repo,
                githubToken,
            );
            renderCounterBadge(badge, counts);
        } catch (err) {
            if (isContextInvalidated(err)) return;
            console.error(
                `Failed to load counts for ${parsed.owner}/${parsed.repo}:`,
                err,
            );
            badge.replaceChildren();
            badge.textContent = ' (error)';
        }
    }
}

void scanRepositories();

const observer = new MutationObserver(() => {
    void scanRepositories();
});

if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
}

interface RepoCounts {
    pr: number;
    sec: number;
    high: number;
    moderate: number;
}

interface CachedRepoEntry {
    timestamp: number;
    data: RepoCounts;
}

interface GitHubPull {
    number: number;
}

interface GitHubDependabotAlert {
    security_advisory?: {
        severity?: 'low' | 'medium' | 'moderate' | 'high' | 'critical' | string;
    };
}
