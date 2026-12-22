import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const page = new URL('./index.html', import.meta.url);
let html = await readFile(page, 'utf8');
for (const name of ['atlas.css', 'favicon.svg']) {
  const content = await readFile(new URL(name, import.meta.url));
  const version = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const old = new RegExp(`href="\\./${name.replace('.', '\\.')}(?:\\?v=[^\"]*)?"`);
  if (!old.test(html)) throw new Error(`Missing asset link: ${name}`);
  html = html.replace(old, `href="./${name}?v=${version}"`);
}
await writeFile(page, html);
