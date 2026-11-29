// public/art/{id}.webp 가 존재하는 캐릭터 id 목록을 빌드 시 생성한다.
// (일러스트가 추가되면 다음 빌드에서 자동 반영 — 없는 파일을 요청해 404가 나지 않게 한다)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const artDir = path.join(root, 'public', 'art');
const ids = [];
if (fs.existsSync(artDir)) {
  for (const file of fs.readdirSync(artDir)) {
    const m = file.match(/^(\d+)\.(webp|png|jpg|jpeg)$/i);
    if (m) ids.push(Number(m[1]));
  }
}
ids.sort((a, b) => a - b);
const out = `// 자동 생성 파일 — tools/gen_art_manifest.mjs\n// public/art/{id}.webp 가 존재하는 캐릭터 id\nexport const ART_IDS: ReadonlySet<number> = new Set([${ids.join(', ')}]);\n`;
fs.writeFileSync(path.join(root, 'src', 'data', 'artManifest.ts'), out);
console.log(`art manifest: ${ids.length}종 (${ids.join(',') || '없음'})`);
