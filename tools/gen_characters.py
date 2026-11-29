#!/usr/bin/env python3
"""무명록 V6.0 — characters.ts 생성기.

입력
  work/myth-origin-v4/data/characters_50.json  (V4.0 50종 원본)
  work/mumyeongnok/tools/extra_skills.json     (제14장 등급별 스킬 확장분)

출력
  work/mumyeongnok/src/data/characters.ts

규칙 (V6.0 제14장)
  전투형 : N5 R5 SR6 SSR6 UR7 LR8
  컬렉션형: 등급 무관 5
"""
import json
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'myth-origin-v4', 'data', 'characters_50.json')
EXTRA = os.path.join(ROOT, 'mumyeongnok', 'tools', 'extra_skills.json')
OUT = os.path.join(ROOT, 'mumyeongnok', 'src', 'data', 'characters.ts')

TARGET_COUNT = {'N': 5, 'R': 5, 'SR': 6, 'SSR': 6, 'UR': 7, 'LR': 8}

REGION_BY_ATTR = {
    '빛': '봉합의 도서관',
    '어둠': '공허의 제단',
    '공허': '공허의 제단',
    '불': '잿빛 회랑',
    '대지': '잿빛 회랑',
    '물': '심연의 항구',
    '번개': '심연의 항구',
    '자연': '이끼 숲의 종탑',
    '바람': '이끼 숲의 종탑',
}
FACTIONS = ['봉합사', '균열추적자', '무명의 기록관']

ART = {
    '몰리': 'art/n_molly.webp',
    '몽글': 'art/c_monggeul.webp',
    '루루': 'art/r_lulu.webp',
    '포포': 'art/sr_popo.webp',
    '키리온': 'art/ssr_kirion.webp',
    '솔라디스': 'art/ur_solaris.webp',
    '아르케온': 'art/lr_archeon.webp',
}
# 43종 일러스트 매핑(tools/art_manifest.json)이 있으면 함께 사용한다.
_manifest = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_manifest.json')
if os.path.exists(_manifest):
    with open(_manifest, encoding='utf-8') as f:
        for entry in json.load(f):
            if entry.get('name') and entry.get('file'):
                ART[entry['name']] = entry['file']


def position(c):
    if c['role_key'] == 'collection':
        return '후열'
    if '전열' in c['role']:
        return '전열'
    if c['role_key'] == 'tank':
        return '전열'
    return '후열'


def base_skills(c):
    b = c['basic_attack']
    a = c['active_skill']
    u = c['ultimate']
    p = c['passive']
    t = c['team_effect']
    aw = c['awakening']
    skills = []
    skills.append({
        'kind': 'basic', 'name': b['name'], 'desc': b['desc'],
        'target': b['target'], 'coef': f"{b['coef_pct']}%" if b['coef_pct'] not in ('—', 0) else '—',
        'condition': '항상 사용 가능', 'duration': '즉시', 'cooldown': None,
        'status': '—', 'link': '—', 'animation': 'basic_' + c['role_key'],
        'awakening': [aw[0]],
    })
    skills.append({
        'kind': 'active', 'name': a['name'], 'desc': a['desc'],
        'target': a['target'], 'coef': (f"{a['coef_pct']}%" if isinstance(a['coef_pct'], (int, float)) else str(a['coef_pct'])),
        'condition': a.get('condition') or '재사용 대기시간 충족 시',
        'duration': '스킬 설명 표기', 'cooldown': a.get('cooldown'),
        'status': a.get('status') or '—', 'link': a.get('link') or '—',
        'animation': 'active_' + c['role_key'], 'awakening': [aw[1]],
    })
    skills.append({
        'kind': 'ultimate', 'name': u['name'], 'desc': u['desc'],
        'target': u['target'], 'coef': (f"{u['coef_pct']}%" if isinstance(u['coef_pct'], (int, float)) and u['coef_pct'] else '—'),
        'condition': '궁극 게이지 100% · 쿨타임 충족 시',
        'duration': '스킬 설명 표기', 'cooldown': None,
        'status': '스킬 설명 표기', 'link': '—',
        'animation': 'ultimate_' + c['role_key'], 'awakening': [aw[4]],
    })
    skills.append({
        'kind': 'passive', 'name': p['name'], 'desc': p['desc'],
        'target': '자신' if '아군 전체' not in p['desc'] else '아군 전체',
        'coef': '—', 'condition': '상시(패시브)', 'duration': '지속', 'cooldown': None,
        'status': '—', 'link': '—', 'animation': 'passive_' + c['role_key'],
        'awakening': [aw[2]],
    })
    skills.append({
        'kind': 'team', 'name': t['name'], 'desc': t['desc'],
        'target': t.get('scope', '아군 전체'), 'coef': '—',
        'condition': '군단 편성 시 발동', 'duration': '전투 중',
        'cooldown': None,
        'status': f"중첩: {t.get('stacking', '중첩 불가')} · 사망 시 {t.get('persists_on_death', '유지')}",
        'link': '—', 'animation': 'team_' + c['role_key'], 'awakening': [aw[3]],
    })
    return skills


def extra_skills(c, extras):
    e = extras.get(str(c['no']))
    out = []
    if not e:
        return out
    for a in e.get('actives', []):
        out.append({
            'kind': 'active', 'name': a['name'], 'desc': a['desc'],
            'target': a['target'], 'coef': a['coef'], 'condition': a['condition'],
            'duration': a['duration'], 'cooldown': a['cooldown'],
            'status': a['status'], 'link': a['link'], 'animation': a['animation'],
            'awakening': [a['awakening']],
        })
    for p in e.get('passives', []):
        out.append({
            'kind': 'passive', 'name': p['name'], 'desc': p['desc'],
            'target': '적 전체', 'coef': p['effect'], 'condition': p['trigger'],
            'duration': '2턴(최대 2중첩)', 'cooldown': None, 'status': p['effect'],
            'link': '—', 'animation': p['animation'], 'awakening': [c['awakening'][4]],
        })
    return out


def main():
    data = json.load(open(SRC, encoding='utf-8'))
    _extra_doc = json.load(open(EXTRA, encoding='utf-8'))
    extras = _extra_doc['extra']
    team_override = _extra_doc.get('team_effect_override', {})
    chars = []
    problems = []
    for c in data['characters']:
        if str(c['no']) in team_override:
            c['team_effect'] = team_override[str(c['no'])]
        sk = base_skills(c)
        extra = extra_skills(c, extras)
        # 액티브 추가분은 기존 액티브 바로 뒤, 패시브 추가분은 기존 패시브 뒤에 삽입
        actives = [s for s in sk if s['kind'] == 'active']
        actives += [s for s in extra if s['kind'] == 'active']
        passives = [s for s in sk if s['kind'] == 'passive']
        passives += [s for s in extra if s['kind'] == 'passive']
        ordered = ([s for s in sk if s['kind'] == 'basic'] + actives +
                   [s for s in sk if s['kind'] == 'ultimate'] + passives +
                   [s for s in sk if s['kind'] == 'team'])
        if c['type'] == '컬렉션형':
            need = 5
        else:
            need = TARGET_COUNT[c['grade']]
        if len(ordered) != need:
            problems.append(f"{c['name']} {c['grade']} {c['type']}: {len(ordered)} != {need}")
        names = [s['name'] for s in ordered]
        if len(set(names)) != len(names):
            problems.append(f"중복 스킬명: {c['name']} {names}")
        chars.append({
            'id': c['no'],
            'name': c['name'],
            'grade': c['grade'],
            'gradeLabel': c['grade_label'],
            'type': c['type'],
            'attribute': c['attribute'],
            'race': c['race'],
            'job': c['job'],
            'role': c['role'],
            'roleKey': c['role_key'],
            'position': position(c),
            'stats': c['stats'],
            'powerIndex': c['power_index'],
            'collectionRatio': c['collection_ratio_pct'],
            'uniqueStat': c['unique_stat'],
            'skills': ordered,
            'awakening': c['awakening'],
            'flavor': c['flavor'],
            'art': ART.get(c['name']),
            'region': REGION_BY_ATTR[c['attribute']],
            'faction': FACTIONS[c['no'] % 3],
        })
    if problems:
        print('!! 문제:', *problems, sep='\n  ')
    # 전역 스킬명 중복 검사
    seen = {}
    for ch in chars:
        for s in ch['skills']:
            key = s['name']
            if key in seen and seen[key] != ch['name']:
                print(f"!! 전역 스킬명 중복: {key} ({seen[key]}, {ch['name']})")
            seen[key] = ch['name']

    header = '''// 무명록 V6.0 — 50종 캐릭터·등급별 스킬 데이터
// 자동 생성 파일: tools/gen_characters.py (원본 work/myth-origin-v4/data/characters_50.json + tools/extra_skills.json)
// 제7장 명단·등급 / 제14장 등급별 스킬 수량 / 제19장 컬렉션형 62.7~66.0% 를 그대로 보존한다.
// 임의 수정 금지: 명단·명칭·수량 변경은 대표 승인 사항이다.

export type Grade = 'N' | 'R' | 'SR' | 'SSR' | 'UR' | 'LR';
export type Attribute = '불' | '물' | '자연' | '번개' | '빛' | '어둠' | '대지' | '바람' | '공허';
export type SkillKind = 'basic' | 'active' | 'ultimate' | 'passive' | 'team';

export interface Skill {
  kind: SkillKind;
  name: string;
  desc: string;
  target: string;
  coef: string;
  condition: string;
  duration: string;
  cooldown: number | null;
  status: string;
  link: string;
  animation: string;
  awakening: string[];
}

export interface Stats {
  hp: number; atk: number; def: number; spd: number; crit: number;
  crit_dmg: number; acc: number; eva: number; eff_hit: number; eff_res: number;
}

export interface Character {
  id: number;
  name: string;
  grade: Grade;
  gradeLabel: string;
  type: '전투형' | '컬렉션형';
  attribute: Attribute;
  race: string;
  job: string;
  role: string;
  roleKey: string;
  position: '전열' | '후열';
  stats: Stats;
  powerIndex: number;
  collectionRatio: number | null;
  uniqueStat: { name: string; value: string };
  skills: Skill[];
  awakening: string[];
  flavor: string;
  art: string | null;
  region: string;
  faction: string;
}

export const SKILL_COUNT_BY_GRADE: Record<Grade, number> = { N: 5, R: 5, SR: 6, SSR: 6, UR: 7, LR: 8 };

'''
    body = 'export const CHARACTERS: Character[] = ' + json.dumps(chars, ensure_ascii=False, indent=2) + ';\n'
    tail = '''
export const CHARACTER_BY_ID: Record<number, Character> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
);

export const byGrade = (g: Grade) => CHARACTERS.filter((c) => c.grade === g);

export const GRADES: Grade[] = ['N', 'R', 'SR', 'SSR', 'UR', 'LR'];
export const ATTRIBUTES: Attribute[] = ['불', '물', '자연', '번개', '빛', '어둠', '대지', '바람', '공허'];

export const skillCountOf = (c: Character) => c.skills.length;
export const skillsOf = (c: Character, kind: SkillKind) => c.skills.filter((s) => s.kind === kind);
'''
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(header + body + tail)
    counts = {}
    for ch in chars:
        counts[ch['grade']] = counts.get(ch['grade'], 0) + 1
    print('생성 완료:', OUT)
    print('등급 수량:', counts, '합계', len(chars))
    print('스킬 수 검증:', 'PASS' if not problems else 'FAIL')
    for g in ['N', 'R', 'SR', 'SSR', 'UR', 'LR']:
        dist = {}
        for ch in chars:
            if ch['grade'] == g:
                dist[len(ch['skills'])] = dist.get(len(ch['skills']), 0) + 1
        print(f'  {g}: 스킬 수 분포 {dist}')


if __name__ == '__main__':
    main()
