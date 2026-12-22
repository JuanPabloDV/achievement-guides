// package.json is what the plugin compares with GitHub, millennium.toml is what
// Millennium shows. They must match.
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const manifest = /^version\s*=\s*"([^"]+)"/m.exec(readFileSync('millennium.toml', 'utf8'))?.[1];
if (version !== manifest) {
  console.error(`Version mismatch: package.json has ${version}, millennium.toml has ${manifest}.`);
  process.exit(1);
}
