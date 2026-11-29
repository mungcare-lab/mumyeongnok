#!/usr/bin/env python3
"""Generate character art raws for 무명록 via the `images` command.

usage: python3 gen.py <id> [<id> ...]
"""
import json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # work/mumyeongnok
OUT = os.path.join(ROOT, 'public', 'art', '_gen')
os.makedirs(OUT, exist_ok=True)

cfg = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_prompts.json'), encoding='utf-8'))
base = cfg['base_style']
items = {it['id']: it['prompt'] for it in cfg['items']}

for name in sys.argv[1:]:
    dst = os.path.join(OUT, f'{name}_raw.png')
    if os.path.exists(dst) and os.path.getsize(dst) > 20000:
        print(f'skip {name} (exists)')
        continue
    prompt = f'{base} {items[name]}'
    t = time.time()
    r = subprocess.run(['images', prompt, '--out', dst], capture_output=True, text=True)
    ok = os.path.exists(dst) and os.path.getsize(dst) > 20000
    print(f'{name}: {"OK" if ok else "FAIL"} {time.time()-t:.0f}s {r.stdout.strip()[:200]} {r.stderr.strip()[:300]}', flush=True)
