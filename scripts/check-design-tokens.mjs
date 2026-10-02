import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const sourceRoots = ['app', 'src'];
const findings = [];
const warnings = [];

function scanDirectory(directory) {
  for (const entry of readdirSync(join(root, directory), {
    withFileTypes: true,
  })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) scanDirectory(path);
    else if (/\.(ts|tsx)$/.test(entry.name) && !path.startsWith('src/theme/'))
      scanFile(path);
  }
}

function scanFile(path) {
  const body = readFileSync(join(root, path), 'utf8');
  for (const [index, line] of body.split('\n').entries()) {
    const location = `${relative(root, join(root, path))}:${index + 1}`;
    if (/#[0-9a-fA-F]{3,8}\b/.test(line))
      findings.push(`${location} raw color literal`);
    if (/style=\{\{/.test(line))
      findings.push(`${location} inline style object`);
    if (
      /\b(shadowColor|shadowOpacity|shadowRadius|shadowOffset|elevation)\s*:/.test(
        line,
      )
    )
      findings.push(`${location} shadow outside theme`);
    if (
      /\b(margin(?:Top|Right|Bottom|Left|Horizontal|Vertical)?|padding(?:Top|Right|Bottom|Left|Horizontal|Vertical)?|gap)\s*:\s*[3-9]\d*\b/.test(
        line,
      )
    )
      warnings.push(`${location} possible spacing literal`);
  }
}

for (const directory of sourceRoots) scanDirectory(directory);
for (const warning of warnings) console.warn(`warning: ${warning}`);
for (const finding of findings) console.error(`error: ${finding}`);
if (findings.length > 0) process.exitCode = 1;
else console.log('Design token check passed.');
