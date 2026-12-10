const tokenInput = document.getElementById('token') as HTMLInputElement | null;
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement | null;
const cleanTokenBtn = document.getElementById(
    'cleanTokenBtn',
) as HTMLButtonElement | null;
const clearCacheBtn = document.getElementById(
    'clearCacheBtn',
) as HTMLButtonElement | null;
const createTokenBtn = document.getElementById(
    'createTokenBtn',
) as HTMLButtonElement | null;
const statusEl = document.getElementById('status') as HTMLDivElement | null;

function setStatus(message: string): void {
    if (statusEl) {
        statusEl.textContent = message;
    }
}

async function clearCachedRepoStats(): Promise<number> {
    const items = await chrome.storage.local.get(null);
    const cacheKeys = Object.keys(items).filter((key) =>
        key.startsWith('repo_stats:'),
    );
    if (cacheKeys.length > 0) {
        await chrome.storage.local.remove(cacheKeys);
    }
    return cacheKeys.length;
}

async function notifyGitHubTabsReset(): Promise<void> {
    const tabs = await chrome.tabs.query({ url: 'https://github.com/*' });
    for (const tab of tabs) {
        if (typeof tab.id === 'number') {
            try {
                await chrome.tabs.sendMessage(tab.id, {
                    type: 'DF_RESET_AND_RESCAN',
                });
            } catch {
                // Ignore tabs where the content script isn't injected
            }
        }
    }
}

if (tokenInput) {
    void chrome.storage.local.get(['githubToken'], ({ githubToken }) => {
        if (typeof githubToken === 'string') {
            tokenInput.value = githubToken;
        }
    });
}

saveBtn?.addEventListener('click', () => {
    void (async () => {
        const token = tokenInput?.value.trim() ?? '';
        await chrome.storage.local.set({ githubToken: token });
        await notifyGitHubTabsReset();
        setStatus(
            token
                ? 'Token saved & tabs refreshed.'
                : 'Token cleared & tabs refreshed.',
        );
    })();
});

cleanTokenBtn?.addEventListener('click', () => {
    void (async () => {
        await chrome.storage.local.remove(['githubToken']);
        const clearedCount = await clearCachedRepoStats();
        if (tokenInput) {
            tokenInput.value = '';
        }
        await notifyGitHubTabsReset();
        setStatus(
            `Token removed and ${clearedCount} cache entry(ies) cleared.`,
        );
    })();
});

clearCacheBtn?.addEventListener('click', () => {
    void (async () => {
        const clearedCount = await clearCachedRepoStats();
        await notifyGitHubTabsReset();
        setStatus(`Cleared ${clearedCount} cached repo(s).`);
    })();
});

createTokenBtn?.addEventListener('click', () => {
    void chrome.tabs.create({
        url: 'https://github.com/settings/tokens/new',
    });
});
