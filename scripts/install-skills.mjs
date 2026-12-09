import { spawnSync } from 'node:child_process';

const sources = [
  ['Leonxlnx/taste-skill', 'design-taste-frontend'],
  ['pbakaus/impeccable', 'impeccable'],
  ['emilkowalski/skills', '*'],
  ['nateherkai/scroll-craft', 'scroll-craft'],
];

for (const [source, skill] of sources) {
  const command = `npx --yes skills add ${source} -a codex -s "${skill}" --copy -y`;
  const result = spawnSync(command, { shell: true, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
