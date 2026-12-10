import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const manifest = JSON.parse(
    fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'),
);
const pkgPath = path.join(root, 'package.json');
const pkg = fs.existsSync(pkgPath)
    ? JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
    : {};

const version = manifest.version || pkg.version || '0.1.0';
const releaseDir = path.join(root, 'release');
const stagingDir = path.join(releaseDir, 'dependabot-counter');
const zipName = `dependabot-counter-v${version}.zip`;
const zipPath = path.join(releaseDir, zipName);

// 1. Compile TypeScript
execSync('pnpm exec tsc', { stdio: 'inherit' });

// 2. Clean & stage runtime files only
fs.rmSync(stagingDir, { recursive: true, force: true });
fs.mkdirSync(stagingDir, { recursive: true });
fs.rmSync(zipPath, { force: true });

for (const item of ['manifest.json', 'popup.html', 'dist']) {
    const src = path.join(root, item);
    if (fs.existsSync(src)) {
        fs.cpSync(src, path.join(stagingDir, item), { recursive: true });
    }
}

const iconsDir = path.join(root, 'icons');
if (fs.existsSync(iconsDir)) {
    fs.cpSync(iconsDir, path.join(stagingDir, 'icons'), { recursive: true });
}

// 3. Create .zip archive
if (process.platform === 'win32') {
    execSync(
        `powershell -NoProfile -Command "Compress-Archive -Path '${stagingDir}\\*' -DestinationPath '${zipPath}' -Force"`,
        { stdio: 'inherit' },
    );
} else {
    execSync(`cd "${stagingDir}" && zip -r "${zipPath}" .`, {
        stdio: 'inherit',
    });
}

// 4. Remove temporary staging folder
fs.rmSync(stagingDir, { recursive: true, force: true });
console.log(`Packaged: ${zipPath}`);
