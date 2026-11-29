// 무명록 V6.0 — 50종 캐릭터·등급별 스킬 데이터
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

export const CHARACTERS: Character[] = [
  {
    "id": 1,
    "name": "하르피온",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "빛",
    "race": "인간",
    "job": "보병",
    "role": "전열·수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 1240,
      "atk": 81,
      "def": 94,
      "spd": 95.6,
      "crit": 6,
      "crit_dmg": 150,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 13
    },
    "powerIndex": 774.6,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "피해 감소",
      "value": "3%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "규율의 찌르기",
        "desc": "전열 1인에게 공격력 100% 피해. 명중 +5%(2턴).",
        "target": "전열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "방패의 벽",
        "desc": "아군 전열 2인에게 2턴간 받는 피해 -20%, 자신은 도발 1턴.",
        "target": "아군 전열 2인",
        "coef": "—",
        "condition": "아군 전열 2인 이상 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "피해감소 20%",
        "link": "도발 대상에게 사용하면 보호막 +5%",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「방패의 벽」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "최후의 방선",
        "desc": "아군 전체 3턴 방어 +25%, 자신의 남은 체력 20% 소모.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「최후의 방선」 도발 중 피격 시 아군 전열 1인의 상태이상 1개 해제"
        ]
      },
      {
        "kind": "passive",
        "name": "전선 고정",
        "desc": "체력 50% 이하일 때 방어 +15%, 상태이상 저항 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「전선 고정」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "보병 규율",
        "desc": "아군 전열 방어 +6%.",
        "target": "전열",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「보병 규율」 전열→아군 전체로 범위 확대"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「방패의 벽」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「전선 고정」 효과 +5%p",
      "4성: 팀 기여 「보병 규율」 전열→아군 전체로 범위 확대",
      "5성: 궁극기 「최후의 방선」 도발 중 피격 시 아군 전열 1인의 상태이상 1개 해제"
    ],
    "flavor": "폐허가 된 왕성의 마지막 문을 지키는 노병. 명령 없이도 자리를 뜨지 않는다.",
    "art": "art/n_harpion.webp",
    "region": "봉합의 도서관",
    "faction": "균열추적자"
  },
  {
    "id": 2,
    "name": "그라토스",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "바람",
    "race": "야수",
    "job": "추격자",
    "role": "근접 딜러",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 950,
      "atk": 115,
      "def": 62,
      "spd": 115.7,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 774.7,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "회피",
      "value": "8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "물어뜯기",
        "desc": "전열 1인에게 공격력 105% 피해.",
        "target": "전열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "무리 사냥",
        "desc": "가장 체력이 낮은 적 1인에게 160% 피해, 아군 야수 1인 행동 게이지 +15%.",
        "target": "적 1인(최저 체력)",
        "coef": "160%",
        "condition": "적 최저 체력 30% 이하 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "—",
        "link": "「무리 사냥」으로 처치 시 게이지 30% 회복",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「무리 사냥」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "회색 돌풍",
        "desc": "적 3인에게 90% 피해 3회, 회피 시 추가 1회.",
        "target": "적 3인",
        "coef": "90%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「회색 돌풍」 회피 3회 누적 시 무리 사냥 쿨타임 초기화"
        ]
      },
      {
        "kind": "passive",
        "name": "본능적 회피",
        "desc": "회피 +8%, 회피 성공 시 다음 기본 공격 피해 +20%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「본능적 회피」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "무리의 냄새",
        "desc": "아군 야수 공격력 +7%.",
        "target": "야수",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 2중첩 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「무리의 냄새」 야수→공격형 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「무리 사냥」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「본능적 회피」 효과 +5%p",
      "4성: 팀 기여 「무리의 냄새」 야수→공격형 전체",
      "5성: 궁극기 「회색 돌풍」 회피 3회 누적 시 무리 사냥 쿨타임 초기화"
    ],
    "flavor": "눈보라 속에서 무리를 잃은 늑대. 달빛 아래에서만 울음소리를 낸다.",
    "art": "art/n_grathos.webp",
    "region": "이끼 숲의 종탑",
    "faction": "무명의 기록관"
  },
  {
    "id": 3,
    "name": "트라칸",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "불",
    "race": "수인",
    "job": "전사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 970,
      "atk": 118,
      "def": 63,
      "spd": 118.4,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 792.4,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "화상 피해",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "불꽃 발톱",
        "desc": "전열 1인에게 105% 피해, 30% 확률로 화상 2턴.",
        "target": "전열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "열혈 돌진",
        "desc": "전열 1인에게 170% 피해, 자신의 방어 -10%(2턴).",
        "target": "전열 1인",
        "coef": "170%",
        "condition": "자신이 화상 상태일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "화상",
        "link": "화상 적에게 사용 시 계수 +25%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「열혈 돌진」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "용암의 일격",
        "desc": "전열 전체에 120% 피해, 화상 대상에게 +40%.",
        "target": "적 전열",
        "coef": "120%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「용암의 일격」 화상 3중첩 적 처치 시 아군 전체 행동 게이지 +10%"
        ]
      },
      {
        "kind": "passive",
        "name": "비늘 방벽",
        "desc": "받는 화상 피해 -50%, 화상 상태에서 공격력 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「비늘 방벽」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "뜨거운 숨결",
        "desc": "아군 불 속성 공격력 +6%.",
        "target": "불 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「뜨거운 숨결」 불 속성→전열 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「열혈 돌진」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「비늘 방벽」 효과 +5%p",
      "4성: 팀 기여 「뜨거운 숨결」 불 속성→전열 전체",
      "5성: 궁극기 「용암의 일격」 화상 3중첩 적 처치 시 아군 전체 행동 게이지 +10%"
    ],
    "flavor": "사막 화산의 도마뱀 부족 출신. 뜨거운 것을 두려워하지 않는 유일한 전사.",
    "art": "art/n_trakhan.webp",
    "region": "잿빛 회랑",
    "faction": "봉합사"
  },
  {
    "id": 4,
    "name": "나세라",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "어둠",
    "race": "인간",
    "job": "도적",
    "role": "암살자",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 930,
      "atk": 112,
      "def": 60,
      "spd": 112.8,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 754.8,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "치명타 피해",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "그림자 찌르기",
        "desc": "후열 1인에게 100% 피해, 명중 +10%.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "급습",
        "desc": "후열 1인에게 180% 피해, 대상이 상태이상 중이면 +30%.",
        "target": "후열 1인",
        "coef": "180%",
        "condition": "적 후열에 표식 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "출혈",
        "link": "은신 중 사용 시 치명타 확률 +20%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「급습」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "밤의 장막",
        "desc": "적 후열 2인에게 130% 피해, 아군 전체 1턴 은신(피격 1회 회피).",
        "target": "적 후열 2인",
        "coef": "130%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「밤의 장막」 은신 중 처치 시 은신 1턴 연장"
        ]
      },
      {
        "kind": "passive",
        "name": "그림자 보폭",
        "desc": "회피 +10%, 첫 행동 시 피해 +25%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「그림자 보폭」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "암살자의 길",
        "desc": "아군 암살자 치명타 확률 +6%.",
        "target": "암살자",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「암살자의 길」 암살자→공격형 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「급습」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「그림자 보폭」 효과 +5%p",
      "4성: 팀 기여 「암살자의 길」 암살자→공격형 전체",
      "5성: 궁극기 「밤의 장막」 은신 중 처치 시 은신 1턴 연장"
    ],
    "flavor": "왕궁의 촛불을 세 번 끈 도둑. 이름 대신 그림자만 남겼다.",
    "art": "art/n_nasera.webp",
    "region": "공허의 제단",
    "faction": "균열추적자"
  },
  {
    "id": 5,
    "name": "도르칸",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "대지",
    "race": "야수",
    "job": "전사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 970,
      "atk": 118,
      "def": 63,
      "spd": 118.0,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 792.0,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "기절 적중",
      "value": "+5%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "분쇄 도끼",
        "desc": "전열 1인에게 110% 피해.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "대지 강타",
        "desc": "전열 2인에게 120% 피해, 40% 확률로 기절 1턴.",
        "target": "전열 2인",
        "coef": "120%",
        "condition": "아군 전열 2인 이상 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "기절",
        "link": "기절 적에게 사용 시 계수 +20%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「대지 강타」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "광폭의 함성",
        "desc": "아군 전체 공격력 +20%(2턴), 자신 도발 1턴.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「광폭의 함성」 기절시킨 적 1인당 자신의 방어 +5%(최대 3중첩)"
        ]
      },
      {
        "kind": "passive",
        "name": "오크의 체력",
        "desc": "체력 +12%, 체력 30% 이하에서 방어 +20%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「오크의 체력」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "전장의 함성",
        "desc": "아군 전열 공격력 +5%.",
        "target": "전열",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 2중첩 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「전장의 함성」 전열→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「대지 강타」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「오크의 체력」 효과 +5%p",
      "4성: 팀 기여 「전장의 함성」 전열→아군 전체",
      "5성: 궁극기 「광폭의 함성」 기절시킨 적 1인당 자신의 방어 +5%(최대 3중첩)"
    ],
    "flavor": "부족을 버리고 인간 용병단에 남은 오크. 약속만은 지킨다.",
    "art": "art/n_dorkhan.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 6,
    "name": "미노르",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "대지",
    "race": "골렘",
    "job": "수호자",
    "role": "수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 1230,
      "atk": 81,
      "def": 93,
      "spd": 95.0,
      "crit": 6,
      "crit_dmg": 150,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 13
    },
    "powerIndex": 770.0,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "보호막 효율",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "돌주먹",
        "desc": "전열 1인에게 95% 피해, 방어 20% 무시.",
        "target": "전열 1인",
        "coef": "95%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "암석 장벽",
        "desc": "아군 1인에게 최대 체력 18% 보호막(3턴).",
        "target": "아군 1인",
        "coef": "0%",
        "condition": "아군 체력 50% 이하 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "보호막",
        "link": "보호막 대상 피격 시 반격(공격력 60%)",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「암석 장벽」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "산사태",
        "desc": "적 전체에 100% 피해, 아군 전열 방어 +20%(2턴).",
        "target": "적 전체",
        "coef": "100%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「산사태」 보호막이 깨질 때 적 전열에 방어 50% 피해"
        ]
      },
      {
        "kind": "passive",
        "name": "단단한 몸",
        "desc": "방어 +18%, 상태이상 저항 +15%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「단단한 몸」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "골렘의 맹세",
        "desc": "아군 수호자 방어 +8%.",
        "target": "수호자",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「골렘의 맹세」 수호자→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「암석 장벽」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「단단한 몸」 효과 +5%p",
      "4성: 팀 기여 「골렘의 맹세」 수호자→아군 전체",
      "5성: 궁극기 「산사태」 보호막이 깨질 때 적 전열에 방어 50% 피해"
    ],
    "flavor": "폐광에서 깨어난 하급 골렘. 주인의 이름을 아직 기억한다.",
    "art": "art/n_minor.webp",
    "region": "잿빛 회랑",
    "faction": "봉합사"
  },
  {
    "id": 7,
    "name": "벨키아",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "바람",
    "race": "야수",
    "job": "정찰병",
    "role": "원거리 딜러",
    "roleKey": "ranged",
    "position": "후열",
    "stats": {
      "hp": 830,
      "atk": 115,
      "def": 54,
      "spd": 107.1,
      "crit": 12,
      "crit_dmg": 154,
      "acc": 95,
      "eva": 5,
      "eff_hit": 12,
      "eff_res": 10
    },
    "powerIndex": 726.1,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "명중",
      "value": "+12%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "깃털 화살",
        "desc": "후열 1인에게 100% 피해.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_ranged",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "야간 시야",
        "desc": "적 1인 표식 2턴(받는 피해 +12%), 아군 전체 명중 +8%(2턴).",
        "target": "적 1인",
        "coef": "0%",
        "condition": "표식 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "표식",
        "link": "표식 부여 후 아군 원거리 게이지 +10%",
        "animation": "active_ranged",
        "awakening": [
          "2성: 액티브 「야간 시야」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "침묵의 급강하",
        "desc": "표식 대상에게 200% 피해, 표식 해제.",
        "target": "표식 대상",
        "coef": "200%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_ranged",
        "awakening": [
          "5성: 궁극기 「침묵의 급강하」 표식 대상 처치 시 적 전체에 표식 1턴"
        ]
      },
      {
        "kind": "passive",
        "name": "올빼미의 눈",
        "desc": "명중 +12%, 표식 대상에게 치명타 확률 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_ranged",
        "awakening": [
          "3성: 패시브 「올빼미의 눈」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "정찰 보고",
        "desc": "아군 원거리 명중 +6%.",
        "target": "원거리",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_ranged",
        "awakening": [
          "4성: 팀 기여 「정찰 보고」 원거리→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「야간 시야」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「올빼미의 눈」 효과 +5%p",
      "4성: 팀 기여 「정찰 보고」 원거리→아군 전체",
      "5성: 궁극기 「침묵의 급강하」 표식 대상 처치 시 적 전체에 표식 1턴"
    ],
    "flavor": "밤에만 날개를 펴는 정찰병. 낮에는 늘 졸고 있다.",
    "art": "art/n_belkia.webp",
    "region": "이끼 숲의 종탑",
    "faction": "균열추적자"
  },
  {
    "id": 8,
    "name": "케르반",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "대지",
    "race": "수인",
    "job": "전사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 960,
      "atk": 116,
      "def": 62,
      "spd": 116.8,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 780.8,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "방어 관통",
      "value": "8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "뿔 들이받기",
        "desc": "전열 1인에게 108% 피해, 자신이 밀려나지 않는다.",
        "target": "전열 1인",
        "coef": "108%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "황소 돌진",
        "desc": "전열 1인에게 175% 피해, 대상 방어 -15%(2턴).",
        "target": "전열 1인",
        "coef": "175%",
        "condition": "자신 체력 50% 이상일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "방어감소",
        "link": "방어감소 적에게 사용 시 계수 +15%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「황소 돌진」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "대지의 고동",
        "desc": "적 전열 전체에 115% 피해, 아군 전열 체력 8% 회복.",
        "target": "적 전열",
        "coef": "115%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「대지의 고동」 방어 감소 대상 공격 시 자신 체력 3% 회복"
        ]
      },
      {
        "kind": "passive",
        "name": "불굴",
        "desc": "체력 40% 이하에서 받는 피해 -15%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「불굴」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "수인의 투지",
        "desc": "아군 수인 최대 체력 +6%.",
        "target": "수인",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 2중첩 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「수인의 투지」 수인→전열 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「황소 돌진」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「불굴」 효과 +5%p",
      "4성: 팀 기여 「수인의 투지」 수인→전열 전체",
      "5성: 궁극기 「대지의 고동」 방어 감소 대상 공격 시 자신 체력 3% 회복"
    ],
    "flavor": "경기장에서 100번 이기고도 주인을 찾지 못한 황소 수인.",
    "art": "art/n_kervan.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 9,
    "name": "가르디온",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "빛",
    "race": "인간",
    "job": "방패병",
    "role": "수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 1280,
      "atk": 84,
      "def": 97,
      "spd": 99.0,
      "crit": 6,
      "crit_dmg": 150,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 13
    },
    "powerIndex": 801.0,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "도발 적중",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "방패 밀치기",
        "desc": "전열 1인에게 90% 피해, 30% 확률로 도발 1턴.",
        "target": "전열 1인",
        "coef": "90%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "성벽 세우기",
        "desc": "아군 전체 받는 피해 -12%(2턴), 자신 도발 2턴.",
        "target": "아군 전체",
        "coef": "0%",
        "condition": "아군 3인 이상 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "피해감소 12%",
        "link": "도발 성공 시 아군 전체 게이지 +5%",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「성벽 세우기」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "불굴의 방패",
        "desc": "자신 최대 체력 30% 보호막, 아군 전열 상태이상 1개 해제.",
        "target": "아군 전열",
        "coef": "—",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「불굴의 방패」 보호막 보유 중 사망 시 아군 전체 보호막 10%"
        ]
      },
      {
        "kind": "passive",
        "name": "수호의 맹세",
        "desc": "도발 중 방어 +20%, 도발 성공 시 아군 1인 게이지 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「수호의 맹세」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "성벽의 의지",
        "desc": "아군 전체 상태이상 저항 +5%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「성벽의 의지」 상태저항 +5%→+8%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「성벽 세우기」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「수호의 맹세」 효과 +5%p",
      "4성: 팀 기여 「성벽의 의지」 상태저항 +5%→+8%",
      "5성: 궁극기 「불굴의 방패」 보호막 보유 중 사망 시 아군 전체 보호막 10%"
    ],
    "flavor": "성문을 지키다 이름을 잃은 방패병. 방패에는 아직 왕가의 문장이 남아 있다.",
    "art": "art/n_gardion.webp",
    "region": "봉합의 도서관",
    "faction": "봉합사"
  },
  {
    "id": 10,
    "name": "미호라",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "번개",
    "race": "수인",
    "job": "도적",
    "role": "암살자",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 950,
      "atk": 115,
      "def": 61,
      "spd": 115.3,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 772.3,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "속도",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "정전기 손톱",
        "desc": "후열 1인에게 100% 피해, 25% 확률로 감전 2턴.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "여우불",
        "desc": "적 1인에게 165% 피해, 감전 대상에게 2회 공격.",
        "target": "적 1인",
        "coef": "165%",
        "condition": "감전 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "감전",
        "link": "감전 적 처치 시 액티브 쿨타임 -1",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「여우불」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "천둥 꼬리",
        "desc": "적 후열 2인에게 125% 피해, 감전 확산.",
        "target": "적 후열 2인",
        "coef": "125%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「천둥 꼬리」 감전 2중첩 적 공격 시 기절 1턴(전투당 2회)"
        ]
      },
      {
        "kind": "passive",
        "name": "민첩",
        "desc": "속도 +10%, 감전 대상 처치 시 게이지 +20%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「민첩」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "번개의 가호",
        "desc": "아군 번개 속도 +6%.",
        "target": "번개 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「번개의 가호」 번개→아군 전체 속도"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「여우불」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「민첩」 효과 +5%p",
      "4성: 팀 기여 「번개의 가호」 번개→아군 전체 속도",
      "5성: 궁극기 「천둥 꼬리」 감전 2중첩 적 공격 시 기절 1턴(전투당 2회)"
    ],
    "flavor": "여우 수인 부락의 말썽꾼. 번개를 훔쳐 달아난 죄로 추방되었다.",
    "art": "art/n_mihora.webp",
    "region": "심연의 항구",
    "faction": "균열추적자"
  },
  {
    "id": 11,
    "name": "티르반",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "대지",
    "race": "드워프",
    "job": "광부",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 970,
      "atk": 118,
      "def": 63,
      "spd": 118.3,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 792.3,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "방어 관통",
      "value": "10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "곡괭이 강타",
        "desc": "전열 1인에게 110% 피해, 방어 10% 무시.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "갱도 붕괴",
        "desc": "적 전열 2인에게 130% 피해, 30% 확률로 기절.",
        "target": "적 전열 2인",
        "coef": "130%",
        "condition": "적 전열 2인 이상일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "기절",
        "link": "기절 적에게 사용 시 방어 무시 +15%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「갱도 붕괴」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "지맥의 분노",
        "desc": "적 전체에 95% 피해, 아군 대지 속성 공격력 +15%(2턴).",
        "target": "적 전체",
        "coef": "95%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「지맥의 분노」 기절시킨 적 1인당 아군 전체 게이지 +5%"
        ]
      },
      {
        "kind": "passive",
        "name": "광부의 폐",
        "desc": "기절 저항 +30%, 방어 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「광부의 폐」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "지맥 감각",
        "desc": "아군 대지 속성 방어 +6%.",
        "target": "대지 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「지맥 감각」 대지→아군 전체 방어"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「갱도 붕괴」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「광부의 폐」 효과 +5%p",
      "4성: 팀 기여 「지맥 감각」 대지→아군 전체 방어",
      "5성: 궁극기 「지맥의 분노」 기절시킨 적 1인당 아군 전체 게이지 +5%"
    ],
    "flavor": "지하 3천 미터에서 노래하는 드워프. 지상의 햇빛을 두려워한다.",
    "art": "art/n_tirvan.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 12,
    "name": "토리안",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "어둠",
    "race": "언데드",
    "job": "창병",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 930,
      "atk": 112,
      "def": 60,
      "spd": 112.7,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 754.7,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "흡혈",
      "value": "4%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "녹슨 창",
        "desc": "전열 1인에게 105% 피해.",
        "target": "전열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "망자의 행진",
        "desc": "전열 2인에게 115% 피해, 자신 체력 5% 회복.",
        "target": "전열 2인",
        "coef": "115%",
        "condition": "아군 언데드 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "출혈",
        "link": "처치 시 아군 언데드 1인 체력 10% 회복",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「망자의 행진」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "해골의 맹세",
        "desc": "적 1인에게 210% 피해, 처치 시 아군 언데드 1인 부활(체력 20%).",
        "target": "적 1인",
        "coef": "210%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「해골의 맹세」 부활 효과 1회 추가(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "불사의 몸",
        "desc": "받는 치유 -30%, 대신 매 턴 체력 4% 회복.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「불사의 몸」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "망자의 인내",
        "desc": "아군 언데드 상태이상 저항 +8%.",
        "target": "언데드",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「망자의 인내」 언데드→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「망자의 행진」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「불사의 몸」 효과 +5%p",
      "4성: 팀 기여 「망자의 인내」 언데드→아군 전체",
      "5성: 궁극기 「해골의 맹세」 부활 효과 1회 추가(전투당 1회)"
    ],
    "flavor": "이름을 잊은 해골 병사. 아직 끝나지 않은 전쟁의 명령을 따른다.",
    "art": "art/n_torian.webp",
    "region": "공허의 제단",
    "faction": "봉합사"
  },
  {
    "id": 13,
    "name": "바스티아",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "자연",
    "race": "괴수",
    "job": "독거미",
    "role": "제어",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 930,
      "atk": 100,
      "def": 63,
      "spd": 110.9,
      "crit": 9,
      "crit_dmg": 150,
      "acc": 95,
      "eva": 5,
      "eff_hit": 14,
      "eff_res": 10
    },
    "powerIndex": 722.9,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "상태이상 적중",
      "value": "+8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "독니",
        "desc": "전열 1인에게 95% 피해, 중독 2턴.",
        "target": "전열 1인",
        "coef": "95%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "거미줄",
        "desc": "적 2인 속박 1턴, 중독 대상에게 80% 피해.",
        "target": "적 2인",
        "coef": "80%",
        "condition": "중독 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "속박",
        "link": "속박 적에게 사용 시 중독 2중첩",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「거미줄」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "독의 포식",
        "desc": "중독 적 전체에 130% 피해, 중독 1중첩당 +20%.",
        "target": "중독 적 전체",
        "coef": "130%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「독의 포식」 속박 중인 적이 받는 중독 피해 2배"
        ]
      },
      {
        "kind": "passive",
        "name": "독성 체액",
        "desc": "중독 피해 +25%, 중독 면역.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「독성 체액」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "독의 길",
        "desc": "아군 자연 속성 상태이상 적중 +6%.",
        "target": "자연 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「독의 길」 자연→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「거미줄」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「독성 체액」 효과 +5%p",
      "4성: 팀 기여 「독의 길」 자연→아군 전체",
      "5성: 궁극기 「독의 포식」 속박 중인 적이 받는 중독 피해 2배"
    ],
    "flavor": "숲의 폐광에 사는 거대 독거미. 실로 만든 인형을 모은다.",
    "art": "art/n_bastia.webp",
    "region": "이끼 숲의 종탑",
    "faction": "균열추적자"
  },
  {
    "id": 14,
    "name": "이란크",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "불",
    "race": "인간",
    "job": "궁수",
    "role": "원거리 딜러",
    "roleKey": "ranged",
    "position": "후열",
    "stats": {
      "hp": 850,
      "atk": 118,
      "def": 56,
      "spd": 110.7,
      "crit": 12,
      "crit_dmg": 154,
      "acc": 95,
      "eva": 5,
      "eff_hit": 12,
      "eff_res": 10
    },
    "powerIndex": 746.7,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "치명타 확률",
      "value": "+6%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "횃불 화살",
        "desc": "후열 1인에게 100% 피해, 20% 확률로 화상.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_ranged",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "모래 폭풍 사격",
        "desc": "적 2인에게 120% 피해, 명중 -10%(2턴).",
        "target": "적 2인",
        "coef": "120%",
        "condition": "화상 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "명중감소",
        "link": "화상 적 명중 시 화상 1중첩 이전",
        "animation": "active_ranged",
        "awakening": [
          "2성: 액티브 「모래 폭풍 사격」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "태양의 화살",
        "desc": "전열 1인에게 230% 피해, 화상 대상에게 +50%.",
        "target": "전열 1인",
        "coef": "230%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_ranged",
        "awakening": [
          "5성: 궁극기 「태양의 화살」 화상 대상 처치 시 화상 1중첩을 다른 적에게 이전"
        ]
      },
      {
        "kind": "passive",
        "name": "사막의 눈",
        "desc": "명중 +8%, 화상 대상 치명타 +12%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_ranged",
        "awakening": [
          "3성: 패시브 「사막의 눈」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "횃불 전술",
        "desc": "아군 불 속성 원거리 공격력 +6%.",
        "target": "불 속성 원거리",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_ranged",
        "awakening": [
          "4성: 팀 기여 「횃불 전술」 불 원거리→불 속성 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「모래 폭풍 사격」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「사막의 눈」 효과 +5%p",
      "4성: 팀 기여 「횃불 전술」 불 원거리→불 속성 전체",
      "5성: 궁극기 「태양의 화살」 화상 대상 처치 시 화상 1중첩을 다른 적에게 이전"
    ],
    "flavor": "사막의 대상단에서 쫓겨난 명사수. 물보다 불을 믿는다.",
    "art": "art/n_irank.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 15,
    "name": "나테온",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "번개",
    "race": "인간",
    "job": "마법사",
    "role": "원거리 딜러",
    "roleKey": "ranged",
    "position": "후열",
    "stats": {
      "hp": 860,
      "atk": 120,
      "def": 57,
      "spd": 112.1,
      "crit": 12,
      "crit_dmg": 154,
      "acc": 95,
      "eva": 5,
      "eff_hit": 12,
      "eff_res": 10
    },
    "powerIndex": 758.1,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "감전 적중",
      "value": "+8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "전격",
        "desc": "후열 1인에게 105% 피해.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_ranged",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "연쇄 번개",
        "desc": "적 3인에게 90% 피해, 감전 대상 1인 추가 타격.",
        "target": "적 3인",
        "coef": "90%",
        "condition": "감전 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "감전",
        "link": "감전 3중첩 적에게 연쇄 1회 추가",
        "animation": "active_ranged",
        "awakening": [
          "2성: 액티브 「연쇄 번개」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "뇌운 소환",
        "desc": "적 전체에 110% 피해, 30% 확률로 감전 2턴.",
        "target": "적 전체",
        "coef": "110%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_ranged",
        "awakening": [
          "5성: 궁극기 「뇌운 소환」 감전 3중첩 적에게 연쇄 번개 즉시 재발동(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "정전기장",
        "desc": "감전 적이 받는 피해 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_ranged",
        "awakening": [
          "3성: 패시브 「정전기장」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "마법 연구",
        "desc": "아군 마법사 공격력 +6%.",
        "target": "마법사",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_ranged",
        "awakening": [
          "4성: 팀 기여 「마법 연구」 마법사→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「연쇄 번개」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「정전기장」 효과 +5%p",
      "4성: 팀 기여 「마법 연구」 마법사→아군 전체",
      "5성: 궁극기 「뇌운 소환」 감전 3중첩 적에게 연쇄 번개 즉시 재발동(전투당 1회)"
    ],
    "flavor": "왕립 마법학원 낙제생. 졸업 시험에서 번개로 교실을 태웠다.",
    "art": "art/n_nateon.webp",
    "region": "심연의 항구",
    "faction": "봉합사"
  },
  {
    "id": 16,
    "name": "백루스",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "물",
    "race": "야수",
    "job": "전사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 960,
      "atk": 116,
      "def": 62,
      "spd": 116.4,
      "crit": 11,
      "crit_dmg": 153,
      "acc": 95,
      "eva": 8,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 780.4,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "최대 체력",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "엄니",
        "desc": "전열 1인에게 108% 피해.",
        "target": "전열 1인",
        "coef": "108%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "설원 돌진",
        "desc": "전열 1인에게 170% 피해, 35% 확률로 둔화.",
        "target": "전열 1인",
        "coef": "170%",
        "condition": "자신이 둔화 상태일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "둔화",
        "link": "둔화 적에게 사용 시 기절 1턴",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「설원 돌진」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "빙판 강타",
        "desc": "적 전열 2인에게 130% 피해, 둔화 대상 기절 1턴.",
        "target": "적 전열 2인",
        "coef": "130%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「빙판 강타」 둔화 적 1인당 자신의 방어 +6%(최대 3중첩)"
        ]
      },
      {
        "kind": "passive",
        "name": "두꺼운 지방",
        "desc": "최대 체력 +10%, 둔화 저항 +30%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「두꺼운 지방」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "설원의 체온",
        "desc": "아군 물 속성 최대 체력 +6%.",
        "target": "물 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「설원의 체온」 물→전열 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「설원 돌진」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「두꺼운 지방」 효과 +5%p",
      "4성: 팀 기여 「설원의 체온」 물→전열 전체",
      "5성: 궁극기 「빙판 강타」 둔화 적 1인당 자신의 방어 +6%(최대 3중첩)"
    ],
    "flavor": "빙하 아래에서 잠든 멧돼지. 깨우면 계곡이 무너진다.",
    "art": "art/n_backrus.webp",
    "region": "심연의 항구",
    "faction": "균열추적자"
  },
  {
    "id": 17,
    "name": "현카르",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "전투형",
    "attribute": "대지",
    "race": "괴수",
    "job": "거북",
    "role": "수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 1210,
      "atk": 80,
      "def": 92,
      "spd": 93.7,
      "crit": 6,
      "crit_dmg": 150,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 13
    },
    "powerIndex": 759.7,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "피해 감소",
      "value": "5%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "등껍질 충돌",
        "desc": "전열 1인에게 90% 피해.",
        "target": "전열 1인",
        "coef": "90%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "바위 껍질",
        "desc": "자신 받는 피해 -30%(2턴), 아군 1인에게 방어 +15%.",
        "target": "자신·아군 1인",
        "coef": "0%",
        "condition": "아군 피격 누적 3회 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "피해감소 30%",
        "link": "보호막 대상에게 방어 +10%",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「바위 껍질」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "대지 방벽",
        "desc": "아군 전체 보호막 12%, 적 전체 속도 -10%(2턴).",
        "target": "아군 전체",
        "coef": "—",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「대지 방벽」 보호막 보유 아군이 피격 시 자신 게이지 +5%"
        ]
      },
      {
        "kind": "passive",
        "name": "노련한 수비",
        "desc": "방어 +15%, 피해감소 효과 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「노련한 수비」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "거북의 인내",
        "desc": "아군 전열 최대 체력 +5%.",
        "target": "전열",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「거북의 인내」 전열→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「바위 껍질」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「노련한 수비」 효과 +5%p",
      "4성: 팀 기여 「거북의 인내」 전열→아군 전체",
      "5성: 궁극기 「대지 방벽」 보호막 보유 아군이 피격 시 자신 게이지 +5%"
    ],
    "flavor": "천 년을 산 바위 거북. 등껍질에 고대 문자가 새겨져 있다.",
    "art": "art/n_hynkar.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 18,
    "name": "몰리",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "컬렉션형",
    "attribute": "자연",
    "race": "정령",
    "job": "잎새 요정",
    "role": "수집·지원",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 600,
      "atk": 62,
      "def": 43,
      "spd": 99.8,
      "crit": 5,
      "crit_dmg": 145,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 491.8,
    "collectionRatio": 66.0,
    "uniqueStat": {
      "name": "회복량",
      "value": "+5%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "잎사귀 흔들기",
        "desc": "전열 1인에게 공격력 60% 피해.",
        "target": "전열 1인",
        "coef": "60%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "새싹 노래",
        "desc": "아군 1인 체력 12% 회복, 2턴 공격력 +5%.",
        "target": "아군 1인",
        "coef": "12%",
        "condition": "아군 체력 50% 이하 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "회복",
        "link": "회복 대상이 자연 속성이면 회복량 +10%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「새싹 노래」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "숲의 자장가",
        "desc": "아군 전체 체력 8% 회복, 상태이상 1개 해제.",
        "target": "아군 전체",
        "coef": "8%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「숲의 자장가」 컬렉션 등록 시 잎새 테두리 해금, 아군 전체 회복량 +1%"
        ]
      },
      {
        "kind": "passive",
        "name": "잎새의 온기",
        "desc": "아군 전체 회복량 +5%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「잎새의 온기」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "이슬의 기록",
        "desc": "아군 전체 골드 획득 +2%. 컬렉션 등록 시 기록 재료 1개 추가.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 회복 5%→8%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「새싹 노래」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「잎새의 온기」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 회복 5%→8%",
      "5성: 궁극기 「숲의 자장가」 컬렉션 등록 시 잎새 테두리 해금, 아군 전체 회복량 +1%"
    ],
    "flavor": "숲의 이슬에서 태어난 잎새 요정. 말 대신 잎을 흔들어 인사한다.",
    "art": "art/n_molly.webp",
    "region": "이끼 숲의 종탑",
    "faction": "봉합사"
  },
  {
    "id": 19,
    "name": "몽글",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "컬렉션형",
    "attribute": "자연",
    "race": "정령",
    "job": "버섯 정령",
    "role": "수집·지원",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 590,
      "atk": 61,
      "def": 43,
      "spd": 97.8,
      "crit": 5,
      "crit_dmg": 145,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 484.8,
    "collectionRatio": 65.1,
    "uniqueStat": {
      "name": "상태저항",
      "value": "+8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "포자 퍼프",
        "desc": "전열 1인에게 55% 피해, 20% 확률로 중독.",
        "target": "전열 1인",
        "coef": "55%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "포자 구름",
        "desc": "아군 전체 상태이상 저항 +10%(2턴).",
        "target": "아군 전체",
        "coef": "0%",
        "condition": "아군 상태이상 2개 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "저항",
        "link": "정화 성공 시 아군 게이지 +5%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「포자 구름」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "버섯잔치",
        "desc": "아군 전체 체력 6% 회복, 중독 적 1인당 +3%.",
        "target": "아군 전체",
        "coef": "6%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「버섯잔치」 컬렉션 등록 시 포자 이펙트 해금, 아군 전체 상태저항 +1%"
        ]
      },
      {
        "kind": "passive",
        "name": "포자 정화",
        "desc": "매 턴 아군 1인 상태이상 1개 해제(30% 확률).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「포자 정화」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "포자의 온기",
        "desc": "아군 전체 최대 체력 +2%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 골드 3%→5%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「포자 구름」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「포자 정화」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 골드 3%→5%",
      "5성: 궁극기 「버섯잔치」 컬렉션 등록 시 포자 이펙트 해금, 아군 전체 상태저항 +1%"
    ],
    "flavor": "비 온 뒤 숲길에 나타나는 꼬마 버섯 정령. 발소리가 젤리 같다.",
    "art": "art/c_monggeul.webp",
    "region": "이끼 숲의 종탑",
    "faction": "균열추적자"
  },
  {
    "id": 20,
    "name": "코르비",
    "grade": "N",
    "gradeLabel": "일반",
    "type": "컬렉션형",
    "attribute": "대지",
    "race": "골렘",
    "job": "아기 돌골렘",
    "role": "수집·수호",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 590,
      "atk": 61,
      "def": 42,
      "spd": 97.6,
      "crit": 5,
      "crit_dmg": 145,
      "acc": 95,
      "eva": 5,
      "eff_hit": 10,
      "eff_res": 10
    },
    "powerIndex": 482.6,
    "collectionRatio": 64.8,
    "uniqueStat": {
      "name": "보호막 효율",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "조약돌 던지기",
        "desc": "후열 1인에게 58% 피해.",
        "target": "후열 1인",
        "coef": "58%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "작은 벽",
        "desc": "아군 1인 보호막 10%(2턴).",
        "target": "아군 1인",
        "coef": "0%",
        "condition": "아군 전열 피격 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "보호막",
        "link": "보호막 대상이 대지 속성이면 보호막 +10%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「작은 벽」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "돌멩이 비",
        "desc": "적 2인에게 70% 피해, 아군 전열 방어 +8%(2턴).",
        "target": "적 2인",
        "coef": "70%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「돌멩이 비」 컬렉션 등록 시 조약돌 장식 해금, 아군 전체 방어 +1%"
        ]
      },
      {
        "kind": "passive",
        "name": "돌의 기억",
        "desc": "방어 +8%, 보호막 효율 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「돌의 기억」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "작은 수호석",
        "desc": "아군 전체 방어 +2%, 받는 피해 -1%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 방어 2%→4%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「작은 벽」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「돌의 기억」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 방어 2%→4%",
      "5성: 궁극기 「돌멩이 비」 컬렉션 등록 시 조약돌 장식 해금, 아군 전체 방어 +1%"
    ],
    "flavor": "광산 깊은 곳에서 태어난 아기 골렘. 손바닥만 한 돌을 보물처럼 쥐고 있다.",
    "art": "art/n_korbi.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 21,
    "name": "메르디아",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "물",
    "race": "정령",
    "job": "정령술사",
    "role": "원거리 딜러",
    "roleKey": "ranged",
    "position": "후열",
    "stats": {
      "hp": 1260,
      "atk": 174,
      "def": 82,
      "spd": 115.6,
      "crit": 16,
      "crit_dmg": 159,
      "acc": 97,
      "eva": 8,
      "eff_hit": 17,
      "eff_res": 15
    },
    "powerIndex": 1053.6,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "회복량",
      "value": "+8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "물의 채찍",
        "desc": "후열 1인에게 105% 피해.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_ranged",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "조류 소환",
        "desc": "적 2인에게 135% 피해, 아군 물 속성 체력 8% 회복.",
        "target": "적 2인",
        "coef": "135%",
        "condition": "아군 물 속성 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "둔화",
        "link": "둔화 적에게 사용 시 회복량 +15%",
        "animation": "active_ranged",
        "awakening": [
          "2성: 액티브 「조류 소환」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "심연의 노래",
        "desc": "적 전체에 125% 피해, 둔화 2턴, 아군 전체 회복량 +15%(2턴).",
        "target": "적 전체",
        "coef": "125%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_ranged",
        "awakening": [
          "5성: 궁극기 「심연의 노래」 둔화 적 3인 이상일 때 궁극기 쿨타임 -1"
        ]
      },
      {
        "kind": "passive",
        "name": "정령의 공명",
        "desc": "물 속성 아군 1인당 자신 공격력 +4%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_ranged",
        "awakening": [
          "3성: 패시브 「정령의 공명」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "물의 인도",
        "desc": "아군 물 속성 공격력 +8%, 회복량 +5%.",
        "target": "물 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_ranged",
        "awakening": [
          "4성: 팀 기여 「물의 인도」 물 속성→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「조류 소환」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「정령의 공명」 효과 +5%p",
      "4성: 팀 기여 「물의 인도」 물 속성→아군 전체",
      "5성: 궁극기 「심연의 노래」 둔화 적 3인 이상일 때 궁극기 쿨타임 -1"
    ],
    "flavor": "바다의 목소리를 듣는 정령술사. 육지에 오면 늘 갈증을 느낀다.",
    "art": "art/r_merdia.webp",
    "region": "심연의 항구",
    "faction": "봉합사"
  },
  {
    "id": 22,
    "name": "헤르카스",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "바람",
    "race": "야수",
    "job": "전사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 1340,
      "atk": 163,
      "def": 86,
      "spd": 115.9,
      "crit": 15,
      "crit_dmg": 158,
      "acc": 97,
      "eva": 11,
      "eff_hit": 15,
      "eff_res": 15
    },
    "powerIndex": 1044.9,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "연격 확률",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "호랑이 발톱",
        "desc": "전열 1인에게 110% 피해, 25% 확률로 출혈.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "질풍 연격",
        "desc": "전열 1인에게 90% 피해 2회, 출혈 대상 1회 추가.",
        "target": "전열 1인",
        "coef": "90%",
        "condition": "출혈 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "출혈",
        "link": "연격 2회 적중 시 출혈 1중첩",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「질풍 연격」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "백호의 포효",
        "desc": "적 전열 전체 140% 피해, 아군 바람 속도 +15%(2턴).",
        "target": "적 전열",
        "coef": "140%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「백호의 포효」 연격 3회 적중 시 다음 액티브 2회 발동"
        ]
      },
      {
        "kind": "passive",
        "name": "맹수의 본능",
        "desc": "속도 +12%, 출혈 대상 치명타 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「맹수의 본능」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "백호의 위엄",
        "desc": "아군 야수 공격력 +8%, 속도 +4%.",
        "target": "야수",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「백호의 위엄」 야수→전열 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「질풍 연격」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「맹수의 본능」 효과 +5%p",
      "4성: 팀 기여 「백호의 위엄」 야수→전열 전체",
      "5성: 궁극기 「백호의 포효」 연격 3회 적중 시 다음 액티브 2회 발동"
    ],
    "flavor": "설원 산맥의 백호 수인 족장. 싸움보다 사냥을 즐긴다.",
    "art": "art/r_herkas.webp",
    "region": "이끼 숲의 종탑",
    "faction": "균열추적자"
  },
  {
    "id": 23,
    "name": "아폴리온",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "어둠",
    "race": "인간",
    "job": "암흑 마법사",
    "role": "제어",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 1360,
      "atk": 146,
      "def": 91,
      "spd": 115.1,
      "crit": 13,
      "crit_dmg": 155,
      "acc": 97,
      "eva": 8,
      "eff_hit": 19,
      "eff_res": 15
    },
    "powerIndex": 1007.1,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "상태이상 적중",
      "value": "+12%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "저주 화살",
        "desc": "후열 1인에게 100% 피해, 30% 확률로 저주 2턴.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "공포의 손",
        "desc": "적 2인 공포 1턴(행동 불가), 저주 대상에게 120% 피해.",
        "target": "적 2인",
        "coef": "120%",
        "condition": "적 버프 2개 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "공포",
        "link": "공포 적에게 사용 시 저주 2턴",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「공포의 손」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "어둠의 파도",
        "desc": "적 전체 120% 피해, 저주 1중첩당 받는 피해 +8%(2턴).",
        "target": "적 전체",
        "coef": "120%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「어둠의 파도」 공포 적 처치 시 아군 전체 게이지 +15%"
        ]
      },
      {
        "kind": "passive",
        "name": "저주의 대가",
        "desc": "저주 적 1인당 자신 공격력 +5%(최대 4중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「저주의 대가」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "어둠의 지식",
        "desc": "아군 어둠 속성 상태이상 적중 +10%.",
        "target": "어둠 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「어둠의 지식」 어둠→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「공포의 손」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「저주의 대가」 효과 +5%p",
      "4성: 팀 기여 「어둠의 지식」 어둠→아군 전체",
      "5성: 궁극기 「어둠의 파도」 공포 적 처치 시 아군 전체 게이지 +15%"
    ],
    "flavor": "금지된 서고의 마지막 사서. 책을 태운 왕국을 저주한다.",
    "art": "art/r_apollion.webp",
    "region": "공허의 제단",
    "faction": "무명의 기록관"
  },
  {
    "id": 24,
    "name": "호르카",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "번개",
    "race": "괴수",
    "job": "그리핀",
    "role": "근접 딜러",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 1370,
      "atk": 166,
      "def": 88,
      "spd": 118.2,
      "crit": 15,
      "crit_dmg": 158,
      "acc": 97,
      "eva": 11,
      "eff_hit": 15,
      "eff_res": 15
    },
    "powerIndex": 1066.2,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "후열 피해",
      "value": "+15%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "번개 발톱",
        "desc": "전열 1인에게 108% 피해, 감전 25%.",
        "target": "전열 1인",
        "coef": "108%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "천둥 급강하",
        "desc": "후열 1인에게 190% 피해, 자신 명중 +10%(2턴).",
        "target": "후열 1인",
        "coef": "190%",
        "condition": "자신이 명중 버프 보유 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "감전",
        "link": "후열 적에게 사용 시 감전 확률 +20%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「천둥 급강하」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "폭풍의 날개",
        "desc": "적 3인에게 120% 피해, 감전 확산 1턴.",
        "target": "적 3인",
        "coef": "120%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「폭풍의 날개」 후열 처치 시 다음 행동 게이지 100%"
        ]
      },
      {
        "kind": "passive",
        "name": "하늘의 지배자",
        "desc": "회피 +10%, 후열 공격 시 피해 +15%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「하늘의 지배자」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "그리핀의 날개",
        "desc": "아군 바람·번개 속도 +6%.",
        "target": "바람·번개",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「그리핀의 날개」 바람·번개→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「천둥 급강하」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「하늘의 지배자」 효과 +5%p",
      "4성: 팀 기여 「그리핀의 날개」 바람·번개→아군 전체",
      "5성: 궁극기 「폭풍의 날개」 후열 처치 시 다음 행동 게이지 100%"
    ],
    "flavor": "폭풍 속에서만 사냥하는 그리핀. 번개를 먹이로 삼는다.",
    "art": "art/r_horka.webp",
    "region": "심연의 항구",
    "faction": "봉합사"
  },
  {
    "id": 25,
    "name": "세타론",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "대지",
    "race": "정령",
    "job": "고대 나무",
    "role": "수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 1860,
      "atk": 122,
      "def": 139,
      "spd": 101.9,
      "crit": 10,
      "crit_dmg": 155,
      "acc": 97,
      "eva": 8,
      "eff_hit": 15,
      "eff_res": 18
    },
    "powerIndex": 1117.9,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "방어",
      "value": "+20%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "뿌리 채찍",
        "desc": "전열 1인에게 95% 피해, 30% 확률로 속박.",
        "target": "전열 1인",
        "coef": "95%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "고목의 품",
        "desc": "아군 2인에게 최대 체력 15% 보호막, 2턴 받는 피해 -10%.",
        "target": "아군 2인",
        "coef": "0%",
        "condition": "아군 피격 누적 4회 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "보호막",
        "link": "보호막 대상이 속박되면 즉시 해제",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「고목의 품」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "숲의 재생",
        "desc": "아군 전체 체력 15% 회복, 속박 적 1인당 +5%.",
        "target": "아군 전체",
        "coef": "15%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「숲의 재생」 보호막 아군 피격 시 반격(공격력 60%, 전투당 3회)"
        ]
      },
      {
        "kind": "passive",
        "name": "오래된 뿌리",
        "desc": "방어 +20%, 속박 저항 +40%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「오래된 뿌리」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "숲의 맹약",
        "desc": "아군 대지 속성 방어 +8%, 회복량 +5%.",
        "target": "대지 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「숲의 맹약」 자연→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「고목의 품」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「오래된 뿌리」 효과 +5%p",
      "4성: 팀 기여 「숲의 맹약」 자연→아군 전체",
      "5성: 궁극기 「숲의 재생」 보호막 아군 피격 시 반격(공격력 60%, 전투당 3회)"
    ],
    "flavor": "천 년 된 숲의 수호자. 말을 잊었지만 노래는 기억한다.",
    "art": "art/r_setharon.webp",
    "region": "잿빛 회랑",
    "faction": "균열추적자"
  },
  {
    "id": 26,
    "name": "세크리아",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "어둠",
    "race": "엘프",
    "job": "궁수",
    "role": "원거리 딜러",
    "roleKey": "ranged",
    "position": "후열",
    "stats": {
      "hp": 1200,
      "atk": 166,
      "def": 78,
      "spd": 110.1,
      "crit": 16,
      "crit_dmg": 159,
      "acc": 97,
      "eva": 8,
      "eff_hit": 17,
      "eff_res": 15
    },
    "powerIndex": 1004.1,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "치명타 확률",
      "value": "+8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "흑요석 화살",
        "desc": "후열 1인에게 105% 피해.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_ranged",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "그림자 사격",
        "desc": "후열 2인에게 130% 피해, 명중 -15%(2턴).",
        "target": "후열 2인",
        "coef": "130%",
        "condition": "자신이 은신 상태일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "명중감소",
        "link": "명중감소 적에게 사용 시 계수 +20%",
        "animation": "active_ranged",
        "awakening": [
          "2성: 액티브 「그림자 사격」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "달 없는 밤",
        "desc": "적 후열 전체 145% 피해, 자신 은신 1턴.",
        "target": "적 후열",
        "coef": "145%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_ranged",
        "awakening": [
          "5성: 궁극기 「달 없는 밤」 은신 중 처치 시 은신 유지(전투당 2회)"
        ]
      },
      {
        "kind": "passive",
        "name": "추방자의 눈",
        "desc": "명중 +10%, 은신 중 피해 +20%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_ranged",
        "awakening": [
          "3성: 패시브 「추방자의 눈」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "추방자의 활",
        "desc": "아군 원거리 치명타 확률 +8%.",
        "target": "원거리",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_ranged",
        "awakening": [
          "4성: 팀 기여 「추방자의 활」 원거리→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「그림자 사격」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「추방자의 눈」 효과 +5%p",
      "4성: 팀 기여 「추방자의 활」 원거리→아군 전체",
      "5성: 궁극기 「달 없는 밤」 은신 중 처치 시 은신 유지(전투당 2회)"
    ],
    "flavor": "어둠의 숲에서 추방된 다크 엘프. 자신의 귀를 스스로 베었다.",
    "art": "art/r_sekria.webp",
    "region": "공허의 제단",
    "faction": "무명의 기록관"
  },
  {
    "id": 27,
    "name": "헬리아",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "불",
    "race": "인간",
    "job": "검사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 1360,
      "atk": 165,
      "def": 87,
      "spd": 117.3,
      "crit": 15,
      "crit_dmg": 158,
      "acc": 97,
      "eva": 11,
      "eff_hit": 15,
      "eff_res": 15
    },
    "powerIndex": 1058.3,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "화상 적중",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "화염 검",
        "desc": "전열 1인에게 110% 피해, 화상 30%.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "불꽃 연무",
        "desc": "적 2인에게 140% 피해, 자신 공격력 +15%(2턴).",
        "target": "적 2인",
        "coef": "140%",
        "condition": "화상 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "화상",
        "link": "화상 3중첩 적에게 사용 시 폭발 50%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「불꽃 연무」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "홍련 베기",
        "desc": "전열 1인에게 250% 피해, 화상 1중첩당 +15%.",
        "target": "전열 1인",
        "coef": "250%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「홍련 베기」 화상 3중첩 적 처치 시 폭발(주변 80% 피해)"
        ]
      },
      {
        "kind": "passive",
        "name": "불의 심장",
        "desc": "화상 적 1인당 공격력 +6%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「불의 심장」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "불꽃의 검",
        "desc": "아군 불 속성 공격력 +8%, 치명타 피해 +6%.",
        "target": "불 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「불꽃의 검」 불→전열 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「불꽃 연무」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「불의 심장」 효과 +5%p",
      "4성: 팀 기여 「불꽃의 검」 불→전열 전체",
      "5성: 궁극기 「홍련 베기」 화상 3중첩 적 처치 시 폭발(주변 80% 피해)"
    ],
    "flavor": "불타는 고향을 등진 검사. 검집 대신 화로를 짊어진다.",
    "art": "art/r_helia.webp",
    "region": "잿빛 회랑",
    "faction": "봉합사"
  },
  {
    "id": 28,
    "name": "루루",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "컬렉션형",
    "attribute": "물",
    "race": "정령",
    "job": "물방울 슬라임",
    "role": "수집·지원",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 880,
      "atk": 90,
      "def": 62,
      "spd": 103.2,
      "crit": 9,
      "crit_dmg": 150,
      "acc": 97,
      "eva": 8,
      "eff_hit": 15,
      "eff_res": 15
    },
    "powerIndex": 673.2,
    "collectionRatio": 65.2,
    "uniqueStat": {
      "name": "기절 저항",
      "value": "+20%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "물방울 퐁",
        "desc": "후열 1인에게 62% 피해.",
        "target": "후열 1인",
        "coef": "62%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "말랑 회복",
        "desc": "아군 1인 체력 15% 회복, 둔화 1개 해제.",
        "target": "아군 1인",
        "coef": "15%",
        "condition": "아군이 둔화 상태일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "회복",
        "link": "둔화 해제 성공 시 회복량 +10%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「말랑 회복」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "물결놀이",
        "desc": "아군 전체 체력 9% 회복, 1턴 받는 피해 -6%.",
        "target": "아군 전체",
        "coef": "9%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「물결놀이」 컬렉션 등록 시 물방울 이펙트 해금, 아군 전체 받는 피해 -1%"
        ]
      },
      {
        "kind": "passive",
        "name": "말랑이",
        "desc": "받는 피해 -6%, 기절 저항 +20%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「말랑이」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "물방울 반짝",
        "desc": "아군 전체 회복량 +3%, 회피 +1%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 회복량 3%→5%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「말랑 회복」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「말랑이」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 회복량 3%→5%",
      "5성: 궁극기 「물결놀이」 컬렉션 등록 시 물방울 이펙트 해금, 아군 전체 받는 피해 -1%"
    ],
    "flavor": "빗물 웅덩이에서 태어난 슬라임. 사람을 닮고 싶어 매일 거울을 본다.",
    "art": "art/r_lulu.webp",
    "region": "심연의 항구",
    "faction": "균열추적자"
  },
  {
    "id": 29,
    "name": "인드론",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "번개",
    "race": "고대 병기",
    "job": "수호병",
    "role": "수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 1840,
      "atk": 121,
      "def": 137,
      "spd": 100.8,
      "crit": 10,
      "crit_dmg": 155,
      "acc": 97,
      "eva": 8,
      "eff_hit": 15,
      "eff_res": 18
    },
    "powerIndex": 1105.8,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "체력 회복",
      "value": "3%/턴"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "충격 건틀릿",
        "desc": "전열 1인에게 100% 피해, 25% 확률로 감전.",
        "target": "전열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "에너지 방패",
        "desc": "아군 2인 보호막 16%, 자신 도발 1턴.",
        "target": "아군 2인",
        "coef": "0%",
        "condition": "아군 수호자 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "보호막",
        "link": "보호막 파괴 시 적 감전 1턴",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「에너지 방패」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "과부하 방벽",
        "desc": "아군 전체 받는 피해 -18%(2턴), 감전 적 전체 100% 피해.",
        "target": "아군 전체",
        "coef": "100%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「과부하 방벽」 보호막 파괴 시 적 전체 감전 1턴"
        ]
      },
      {
        "kind": "passive",
        "name": "자동 수리",
        "desc": "턴 시작 시 체력 3% 회복, 감전 면역.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「자동 수리」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "고대 병기",
        "desc": "아군 수호자 방어 +8%, 상태저항 +5%.",
        "target": "수호자",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「고대 병기」 수호자→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「에너지 방패」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「자동 수리」 효과 +5%p",
      "4성: 팀 기여 「고대 병기」 수호자→아군 전체",
      "5성: 궁극기 「과부하 방벽」 보호막 파괴 시 적 전체 감전 1턴"
    ],
    "flavor": "폐허에서 발굴된 고대 병기. 아직 종료되지 않은 명령을 수행 중이다.",
    "art": "art/r_indron.webp",
    "region": "심연의 항구",
    "faction": "무명의 기록관"
  },
  {
    "id": 30,
    "name": "이세리아",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "물",
    "race": "인간",
    "job": "얼음 마법사",
    "role": "제어",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 1360,
      "atk": 146,
      "def": 91,
      "spd": 115.2,
      "crit": 13,
      "crit_dmg": 155,
      "acc": 97,
      "eva": 8,
      "eff_hit": 19,
      "eff_res": 15
    },
    "powerIndex": 1007.2,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "빙결 적중",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "얼음 파편",
        "desc": "후열 1인에게 100% 피해, 30% 확률로 둔화.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "빙결",
        "desc": "적 2인 빙결 1턴(행동 불가), 둔화 대상 130% 피해.",
        "target": "적 2인",
        "coef": "130%",
        "condition": "둔화 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "빙결",
        "link": "빙결 적에게 사용 시 계수 +25%",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「빙결」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "설원의 감옥",
        "desc": "적 전체 110% 피해, 둔화 2턴, 빙결 대상 받는 피해 +15%.",
        "target": "적 전체",
        "coef": "110%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「설원의 감옥」 빙결 2회 적중 시 다음 액티브 쿨타임 초기화"
        ]
      },
      {
        "kind": "passive",
        "name": "한기의 장막",
        "desc": "빙결 적 처치 시 아군 전체 게이지 +10%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「한기의 장막」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "빙결 연구",
        "desc": "아군 물 속성 상태이상 적중 +10%.",
        "target": "물 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「빙결 연구」 물→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「빙결」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「한기의 장막」 효과 +5%p",
      "4성: 팀 기여 「빙결 연구」 물→아군 전체",
      "5성: 궁극기 「설원의 감옥」 빙결 2회 적중 시 다음 액티브 쿨타임 초기화"
    ],
    "flavor": "북부 마법탑의 냉기 연구자. 감정을 얼리는 법을 먼저 배웠다.",
    "art": "art/r_iseria.webp",
    "region": "심연의 항구",
    "faction": "봉합사"
  },
  {
    "id": 31,
    "name": "로키안",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "전투형",
    "attribute": "공허",
    "race": "인간",
    "job": "암살자",
    "role": "암살자",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 1380,
      "atk": 167,
      "def": 88,
      "spd": 118.9,
      "crit": 15,
      "crit_dmg": 158,
      "acc": 97,
      "eva": 11,
      "eff_hit": 15,
      "eff_res": 15
    },
    "powerIndex": 1071.9,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "회피",
      "value": "+12%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "가면 찌르기",
        "desc": "후열 1인에게 105% 피해, 20% 확률로 출혈.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "가면 교체",
        "desc": "적 1인 190% 피해, 자신 표식 해제·은신 1턴.",
        "target": "적 1인",
        "coef": "190%",
        "condition": "자신이 표식 상태일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "출혈",
        "link": "은신 중 사용 시 출혈 2중첩",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「가면 교체」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "무명의 밤",
        "desc": "후열 2인에게 160% 피해, 처치 시 은신 유지.",
        "target": "후열 2인",
        "coef": "160%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「무명의 밤」 은신 해제 시 다음 공격 치명타 확률 +30%"
        ]
      },
      {
        "kind": "passive",
        "name": "얼굴 없는 자",
        "desc": "회피 +12%, 표식 저항 +50%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「얼굴 없는 자」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "무명의 규칙",
        "desc": "아군 암살자 속도 +8%, 치명타 피해 +8%.",
        "target": "암살자",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「무명의 규칙」 암살자→공격형 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「가면 교체」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「얼굴 없는 자」 효과 +5%p",
      "4성: 팀 기여 「무명의 규칙」 암살자→공격형 전체",
      "5성: 궁극기 「무명의 밤」 은신 해제 시 다음 공격 치명타 확률 +30%"
    ],
    "flavor": "얼굴을 바꾸는 가면을 쓴 암살자. 자신의 진짜 얼굴도 잊었다.",
    "art": "art/r_lokian.webp",
    "region": "공허의 제단",
    "faction": "균열추적자"
  },
  {
    "id": 32,
    "name": "피피",
    "grade": "R",
    "gradeLabel": "희귀",
    "type": "컬렉션형",
    "attribute": "바람",
    "race": "정령",
    "job": "씨앗 요정",
    "role": "수집·지원",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 860,
      "atk": 89,
      "def": 62,
      "spd": 102.0,
      "crit": 9,
      "crit_dmg": 150,
      "acc": 97,
      "eva": 8,
      "eff_hit": 15,
      "eff_res": 15
    },
    "powerIndex": 665.0,
    "collectionRatio": 64.4,
    "uniqueStat": {
      "name": "속도",
      "value": "+4%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "씨앗 튕기기",
        "desc": "후열 1인에게 60% 피해.",
        "target": "후열 1인",
        "coef": "60%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "바람 산들",
        "desc": "아군 전체 속도 +10%(2턴), 1인 게이지 +15%.",
        "target": "아군 전체",
        "coef": "0%",
        "condition": "아군 속도 버프 보유 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "속도",
        "link": "회피 성공 시 아군 게이지 +5%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「바람 산들」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "씨앗 폭풍",
        "desc": "적 2인 70% 피해, 아군 전체 회피 +8%(2턴).",
        "target": "적 2인",
        "coef": "70%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「씨앗 폭풍」 컬렉션 등록 시 씨앗 날개 해금, 아군 전체 속도 +1%"
        ]
      },
      {
        "kind": "passive",
        "name": "가벼운 날개",
        "desc": "회피 +10%, 아군 전체 속도 +3%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「가벼운 날개」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "씨앗 바람",
        "desc": "아군 전체 속도 +2%. 후열 편성 시 회피 +2%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 속도 2%→4%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「바람 산들」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「가벼운 날개」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 속도 2%→4%",
      "5성: 궁극기 「씨앗 폭풍」 컬렉션 등록 시 씨앗 날개 해금, 아군 전체 속도 +1%"
    ],
    "flavor": "민들레 씨앗에서 태어난 요정. 바람이 부는 곳이면 어디든 간다.",
    "art": "art/r_pipi.webp",
    "region": "이끼 숲의 종탑",
    "faction": "무명의 기록관"
  },
  {
    "id": 33,
    "name": "아테리아",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "빛",
    "race": "인간",
    "job": "여전사",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 1850,
      "atk": 229,
      "def": 123,
      "spd": 122.8,
      "crit": 19,
      "crit_dmg": 168,
      "acc": 100,
      "eva": 14,
      "eff_hit": 20,
      "eff_res": 20
    },
    "powerIndex": 1425.8,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "치명타 피해",
      "value": "+12%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "월광 검",
        "desc": "전열 1인에게 110% 피해, 25% 확률로 표식.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "달빛 베기",
        "desc": "적 2인 150% 피해, 표식 대상 추가 1회.",
        "target": "적 2인",
        "coef": "150%",
        "condition": "표식 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "표식",
        "link": "표식 3중첩 적에게 사용 시 방어 무시 20%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「달빛 베기」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "월영 표식",
        "desc": "표식 적 1인에게 160% 피해. 대상의 표식을 1중첩 소모해 아군 전열 1인의 행동 게이지 +20%.",
        "target": "표식 적 1인",
        "coef": "160%",
        "condition": "표식 적 1중첩 이상 존재 시",
        "duration": "게이지 즉시 / 표식 소모",
        "cooldown": 3,
        "status": "표식 소모",
        "link": "게이지를 받은 아군이 빛 속성이면 게이지 +10% 추가, 자신 치명타 확률 +10%(2턴)",
        "animation": "moon_sigil",
        "awakening": [
          "3성: 표식을 소모한 대상에게 표식 1중첩을 다시 부여"
        ]
      },
      {
        "kind": "ultimate",
        "name": "월식의 춤",
        "desc": "적 전체 150% 피해, 표식 1중첩당 +10%, 자신 공격력 +20%(2턴).",
        "target": "적 전체",
        "coef": "150%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「월식의 춤」 표식 3중첩 적 공격 시 방어 무시 30%"
        ]
      },
      {
        "kind": "passive",
        "name": "달의 가호",
        "desc": "표식 적 1인당 치명타 확률 +8%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「달의 가호」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "달빛의 맹세",
        "desc": "아군 빛 속성 공격력 +9%, 치명타 피해 +8%.",
        "target": "빛 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「달빛의 맹세」 빛→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「달빛 베기」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「달의 가호」 효과 +5%p",
      "4성: 팀 기여 「달빛의 맹세」 빛→아군 전체",
      "5성: 궁극기 「월식의 춤」 표식 3중첩 적 공격 시 방어 무시 30%"
    ],
    "flavor": "달이 뜨면 왕국의 폐허를 지키는 여전사. 그림자가 두 개다.",
    "art": "art/sr_atheria.webp",
    "region": "봉합의 도서관",
    "faction": "봉합사"
  },
  {
    "id": 34,
    "name": "아누카스",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "어둠",
    "race": "언데드",
    "job": "심판관",
    "role": "제어",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 1820,
      "atk": 201,
      "def": 127,
      "spd": 119.1,
      "crit": 17,
      "crit_dmg": 165,
      "acc": 100,
      "eva": 11,
      "eff_hit": 24,
      "eff_res": 20
    },
    "powerIndex": 1340.1,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "최대 체력 피해",
      "value": "+2%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "심판의 사슬",
        "desc": "후열 1인에게 105% 피해, 30% 확률로 속박.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "죄의 무게",
        "desc": "적 2인 속박 1턴, 대상 최대 체력 8% 피해.",
        "target": "적 2인",
        "coef": "0%",
        "condition": "아군 사망 1인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "속박",
        "link": "속박 적에게 사용 시 최대 체력 피해 +2%",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「죄의 무게」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "판결의 사슬",
        "desc": "속박된 적 최대 2인에게 대상 최대 체력 10% 피해. 속박이 해제된 적은 1턴 기절.",
        "target": "속박 적 최대 2인",
        "coef": "최대 체력 10%",
        "condition": "속박 적 1인 이상 존재 시",
        "duration": "기절 1턴",
        "cooldown": 4,
        "status": "기절(속박 해제 시)",
        "link": "아군 사망자 1인 이상이면 대상 +1인, 기절 지속 +1턴",
        "animation": "verdict_chain",
        "awakening": [
          "4성: 속박이 없는 적 1인에게도 사슬이 튕겨 6% 피해"
        ]
      },
      {
        "kind": "ultimate",
        "name": "망자의 법정",
        "desc": "적 전체 130% 피해, 속박 적 1인당 아군 전체 방어 +8%(2턴).",
        "target": "적 전체",
        "coef": "130%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「망자의 법정」 아군 사망 시 적 전체 속박 1턴(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "불멸의 판결",
        "desc": "죽은 아군 1인당 공격력 +10%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「불멸의 판결」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "심판의 자리",
        "desc": "아군 언데드 공격력 +9%, 상태저항 +8%.",
        "target": "언데드",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「심판의 자리」 언데드→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「죄의 무게」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「불멸의 판결」 효과 +5%p",
      "4성: 팀 기여 「심판의 자리」 언데드→아군 전체",
      "5성: 궁극기 「망자의 법정」 아군 사망 시 적 전체 속박 1턴(전투당 1회)"
    ],
    "flavor": "죽은 자들의 법을 집행하는 심판관. 산 자의 변론은 듣지 않는다.",
    "art": "art/sr_anukas.webp",
    "region": "공허의 제단",
    "faction": "균열추적자"
  },
  {
    "id": 35,
    "name": "오르시온",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "불",
    "race": "수인",
    "job": "군주",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 1800,
      "atk": 224,
      "def": 120,
      "spd": 119.9,
      "crit": 19,
      "crit_dmg": 168,
      "acc": 100,
      "eva": 14,
      "eff_hit": 20,
      "eff_res": 20
    },
    "powerIndex": 1391.9,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "전열 공격력",
      "value": "+15%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "사자 발톱",
        "desc": "전열 1인에게 112% 피해, 30% 확률로 화상.",
        "target": "전열 1인",
        "coef": "112%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "왕의 포효",
        "desc": "적 전열 전체 130% 피해, 아군 전체 공격력 +15%(2턴).",
        "target": "적 전열",
        "coef": "130%",
        "condition": "자신이 전열 배치일 때",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "화상",
        "link": "화상 적 3인 이상 시 아군 공격 +5%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「왕의 포효」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "화염 돌격",
        "desc": "자신의 도발을 해제하고 전열 1인에게 210% 피해. 아군 전열의 화상 1중첩을 흡수해 중첩당 피해 +15%.",
        "target": "적 전열 1인",
        "coef": "210% (+15%/흡수 중첩)",
        "condition": "자신이 도발 상태일 때",
        "duration": "즉시",
        "cooldown": 4,
        "status": "흡수한 화상을 대상에게 2턴 부여, 대상 방어 -10%",
        "link": "아군 불 속성 2인 이상 편성 시 아군 전체 게이지 +10%",
        "animation": "lion_charge",
        "awakening": [
          "2성: 흡수 중첩당 피해 증가 15%→20%"
        ]
      },
      {
        "kind": "ultimate",
        "name": "태양 왕좌",
        "desc": "적 3인 170% 피해, 화상 1중첩당 +12%, 자신 도발 2턴.",
        "target": "적 3인",
        "coef": "170%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「태양 왕좌」 화상 적 처치 시 아군 전체 공격력 +5%(3중첩)"
        ]
      },
      {
        "kind": "passive",
        "name": "군주의 위엄",
        "desc": "전열에 있을 때 공격력 +15%, 방어 +10%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「군주의 위엄」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "사자 군단",
        "desc": "아군 불 속성·수인 공격력 +10%.",
        "target": "불·수인",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「사자 군단」 불·수인→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「왕의 포효」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「군주의 위엄」 효과 +5%p",
      "4성: 팀 기여 「사자 군단」 불·수인→아군 전체",
      "5성: 궁극기 「태양 왕좌」 화상 적 처치 시 아군 전체 공격력 +5%(3중첩)"
    ],
    "flavor": "황금 사자 수인의 군주. 왕관 대신 상처를 쓰고 있다.",
    "art": "art/sr_orsion.webp",
    "region": "잿빛 회랑",
    "faction": "무명의 기록관"
  },
  {
    "id": 36,
    "name": "천무랑",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "바람",
    "race": "인간",
    "job": "무사",
    "role": "암살자",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 1880,
      "atk": 233,
      "def": 125,
      "spd": 125.0,
      "crit": 19,
      "crit_dmg": 168,
      "acc": 100,
      "eva": 14,
      "eff_hit": 20,
      "eff_res": 20
    },
    "powerIndex": 1450.0,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "속도",
      "value": "+15%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "쌍검 베기",
        "desc": "후열 1인에게 108% 피해 2회.",
        "target": "후열 1인",
        "coef": "108%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "질풍참",
        "desc": "후열 1인 200% 피해, 자신 속도 +20%(2턴).",
        "target": "후열 1인",
        "coef": "200%",
        "condition": "자신이 속도 버프 보유 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "출혈",
        "link": "처치 시 게이지 30% 회복",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「질풍참」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "이중 잔영",
        "desc": "후열 1인에게 170% 피해 후, 전열 1인에게 90% 피해로 이어 베기. 잔영 이동으로 이번 턴 회피 +15%.",
        "target": "후열 1인 → 전열 1인",
        "coef": "170% → 90%",
        "condition": "자신이 속도 버프 보유 시",
        "duration": "회피 +15%(1턴)",
        "cooldown": 3,
        "status": "연속 타격",
        "link": "속도 버프 2중첩 이상이면 두 번째 타격 계수 130%, 첫 타격 치명타 확률 +15%",
        "animation": "afterimage_slash",
        "awakening": [
          "5성: 두 번째 타격이 적 buff 1개를 제거"
        ]
      },
      {
        "kind": "ultimate",
        "name": "무영의 검",
        "desc": "적 3인에게 140% 피해, 가장 체력이 낮은 적에게 1회 추가.",
        "target": "적 3인",
        "coef": "140%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「무영의 검」 적 처치 시 행동 게이지 50% 회복(턴당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "무영",
        "desc": "속도 +15%, 첫 행동 게이지 30% 선충전.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「무영」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "검의 길",
        "desc": "아군 암살자·무사 속도 +10%, 치명타 확률 +8%.",
        "target": "암살자",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「검의 길」 암살자→아군 전체 속도"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「질풍참」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「무영」 효과 +5%p",
      "4성: 팀 기여 「검의 길」 암살자→아군 전체 속도",
      "5성: 궁극기 「무영의 검」 적 처치 시 행동 게이지 50% 회복(턴당 1회)"
    ],
    "flavor": "동방에서 건너온 무사. 검을 뽑지 않고 이기는 법을 찾고 있다.",
    "art": "art/sr_cheonmurang.webp",
    "region": "이끼 숲의 종탑",
    "faction": "봉합사"
  },
  {
    "id": 37,
    "name": "펜라스",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "물",
    "race": "야수",
    "job": "거대 늑대",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 1870,
      "atk": 232,
      "def": 124,
      "spd": 124.4,
      "crit": 19,
      "crit_dmg": 168,
      "acc": 100,
      "eva": 14,
      "eff_hit": 20,
      "eff_res": 20
    },
    "powerIndex": 1442.4,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "피해 감소",
      "value": "6%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "서리 이빨",
        "desc": "전열 1인에게 110% 피해, 30% 확률로 둔화.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "빙하 포효",
        "desc": "적 전열 2인 150% 피해, 둔화 2턴.",
        "target": "적 전열 2인",
        "coef": "150%",
        "condition": "둔화 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "둔화",
        "link": "둔화 적에게 사용 시 방어 +10%",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「빙하 포효」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "빙판 밀치기",
        "desc": "적 전열 2인에게 140% 피해. 둔화 상태인 적을 후열로 밀어내고 1턴간 방어 -15%.",
        "target": "적 전열 2인",
        "coef": "140%",
        "condition": "둔화 적 1인 이상 존재 시",
        "duration": "위치 이동 1턴 / 방어 -15%",
        "cooldown": 4,
        "status": "위치 이동·방어 감소",
        "link": "아군 물 속성 2인 이상 편성 시 밀어낸 적의 둔화 1턴 연장",
        "animation": "ice_slam",
        "awakening": [
          "4성: 밀어낸 적이 후열에 있을 때 아군 전체 방어 +8%(2턴)"
        ]
      },
      {
        "kind": "ultimate",
        "name": "설원의 왕",
        "desc": "적 전체 140% 피해, 둔화 적 1인당 자신 방어 +10%(3중첩).",
        "target": "적 전체",
        "coef": "140%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「설원의 왕」 둔화 적 3인 이상일 때 자신 면역 1회"
        ]
      },
      {
        "kind": "passive",
        "name": "서리의 갑옷",
        "desc": "받는 피해 -10%, 둔화 적 공격 시 피해 +15%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「서리의 갑옷」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "설원의 무리",
        "desc": "아군 물 속성·야수 방어 +10%, 최대 체력 +6%.",
        "target": "물·야수",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「설원의 무리」 물·야수→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「빙하 포효」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「서리의 갑옷」 효과 +5%p",
      "4성: 팀 기여 「설원의 무리」 물·야수→아군 전체",
      "5성: 궁극기 「설원의 왕」 둔화 적 3인 이상일 때 자신 면역 1회"
    ],
    "flavor": "빙하를 지키는 거대 늑대. 키리온의 오랜 벗이다.",
    "art": "art/sr_penras.webp",
    "region": "심연의 항구",
    "faction": "균열추적자"
  },
  {
    "id": 38,
    "name": "요르카인",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "자연",
    "race": "용족",
    "job": "독룡",
    "role": "제어",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 1850,
      "atk": 204,
      "def": 129,
      "spd": 120.8,
      "crit": 17,
      "crit_dmg": 165,
      "acc": 100,
      "eva": 11,
      "eff_hit": 24,
      "eff_res": 20
    },
    "powerIndex": 1360.8,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "중독 피해",
      "value": "+30%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "독성 숨결",
        "desc": "후열 1인에게 105% 피해, 중독 2턴.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "심해의 독안개",
        "desc": "적 3인 중독 2턴, 중독 적에게 100% 피해.",
        "target": "적 3인",
        "coef": "100%",
        "condition": "중독 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "중독",
        "link": "중독 3중첩 적에게 사용 시 회복 봉인 1턴",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「심해의 독안개」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "맹독 폭발",
        "desc": "중독 3중첩 이상인 적 1인의 중독을 폭발시켜 중첩×80% 피해를 주고, 중독 2중첩을 다시 부여한다. 대상 회복 봉인 2턴.",
        "target": "중독 적 1인",
        "coef": "중독 중첩×80%",
        "condition": "중독 3중첩 이상 적 존재 시",
        "duration": "회복 봉인 2턴 / 중독 재부여",
        "cooldown": 4,
        "status": "회복 봉인·중독 재부여",
        "link": "아군 자연 속성 2인 이상 편성 시 폭발 피해 +20%, 주변 적 1인에게 중독 1중첩 전이",
        "animation": "venom_burst",
        "awakening": [
          "3성: 폭발 후 부여하는 중독 2→3중첩"
        ]
      },
      {
        "kind": "ultimate",
        "name": "독룡의 소용돌이",
        "desc": "적 전체 135% 피해, 중독 1중첩당 +10%, 회복 봉인 1턴.",
        "target": "적 전체",
        "coef": "135%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「독룡의 소용돌이」 중독 3중첩 적 사망 시 중독을 인접 적에게 이전"
        ]
      },
      {
        "kind": "passive",
        "name": "맹독의 혈통",
        "desc": "중독 피해 +30%, 중독 면역.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「맹독의 혈통」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "심해의 독",
        "desc": "아군 자연 속성 상태이상 적중 +10%, 중독 피해 +10%.",
        "target": "자연 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「심해의 독」 자연→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「심해의 독안개」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「맹독의 혈통」 효과 +5%p",
      "4성: 팀 기여 「심해의 독」 자연→아군 전체",
      "5성: 궁극기 「독룡의 소용돌이」 중독 3중첩 적 사망 시 중독을 인접 적에게 이전"
    ],
    "flavor": "심해에 잠든 독룡. 숨결 한 번에 항로가 끊긴다.",
    "art": "art/sr_yorkain.webp",
    "region": "이끼 숲의 종탑",
    "faction": "무명의 기록관"
  },
  {
    "id": 39,
    "name": "칼리온",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "전투형",
    "attribute": "공허",
    "race": "마족",
    "job": "마녀",
    "role": "마법사",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 1820,
      "atk": 201,
      "def": 127,
      "spd": 119.1,
      "crit": 17,
      "crit_dmg": 165,
      "acc": 100,
      "eva": 11,
      "eff_hit": 24,
      "eff_res": 20
    },
    "powerIndex": 1340.1,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "버프 제거",
      "value": "1개/액티브"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "공허의 손길",
        "desc": "후열 1인에게 105% 피해, 30% 확률로 균열.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "계약의 대가",
        "desc": "적 2인 130% 피해, 대상 버프 1개 제거, 자신 체력 8% 회복.",
        "target": "적 2인",
        "coef": "130%",
        "condition": "적 버프 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "균열",
        "link": "버프 제거 성공 시 게이지 +15%",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「계약의 대가」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "계약 전가",
        "desc": "아군 1인에게 걸린 디버프 2개를 적 2인에게 전이한다. 전이 1개당 90% 피해와 함께 대상의 버프 1개를 지운다.",
        "target": "적 2인",
        "coef": "90% /전이 1개",
        "condition": "아군에게 디버프 2개 이상 존재 시",
        "duration": "전이된 디버프의 남은 지속시간 유지",
        "cooldown": 4,
        "status": "디버프 전이·버프 제거",
        "link": "자신 게이지 30% 이상이면 전이한 디버프 지속 +1턴, 공허 속성 아군은 디버프 1개 추가 전이",
        "animation": "contract_seal",
        "awakening": [
          "5성: 전이 후 대상이 받는 디버프 지속 +1턴"
        ]
      },
      {
        "kind": "ultimate",
        "name": "빈자리의 의식",
        "desc": "적 전체 130% 피해, 적 시너지 효과 2턴 봉인.",
        "target": "적 전체",
        "coef": "130%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「빈자리의 의식」 적 시너지 봉인 성공 시 아군 전체 게이지 +10%"
        ]
      },
      {
        "kind": "passive",
        "name": "계약자",
        "desc": "적 버프 제거 시마다 공격력 +8%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「계약자」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "공허의 계약",
        "desc": "아군 공허 속성 공격력 +10%, 상태저항 +10%.",
        "target": "공허 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「공허의 계약」 공허→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「계약의 대가」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「계약자」 효과 +5%p",
      "4성: 팀 기여 「공허의 계약」 공허→아군 전체",
      "5성: 궁극기 「빈자리의 의식」 적 시너지 봉인 성공 시 아군 전체 게이지 +10%"
    ],
    "flavor": "사막의 계약 마녀. 이름을 부르면 무엇이든 값을 치르게 한다.",
    "art": "art/sr_kalion.webp",
    "region": "공허의 제단",
    "faction": "봉합사"
  },
  {
    "id": 40,
    "name": "포포",
    "grade": "SR",
    "gradeLabel": "영웅",
    "type": "컬렉션형",
    "attribute": "자연",
    "race": "정령",
    "job": "버섯 마법사",
    "role": "수집·지원",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 1150,
      "atk": 122,
      "def": 85,
      "spd": 104.7,
      "crit": 13,
      "crit_dmg": 160,
      "acc": 100,
      "eva": 11,
      "eff_hit": 20,
      "eff_res": 20
    },
    "powerIndex": 870.7,
    "collectionRatio": 63.0,
    "uniqueStat": {
      "name": "회복량",
      "value": "+8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "포자 마법",
        "desc": "후열 1인에게 62% 피해, 20% 확률로 중독.",
        "target": "후열 1인",
        "coef": "62%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "모험가의 가방",
        "desc": "아군 2인 체력 14% 회복, 상태이상 1개 해제.",
        "target": "아군 2인",
        "coef": "14%",
        "condition": "아군 상태이상 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "회복",
        "link": "회복 대상이 컬렉션형이면 회복량 +15%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「모험가의 가방」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "버섯 왕국",
        "desc": "아군 전체 체력 10% 회복, 2턴 공격력 +8%.",
        "target": "아군 전체",
        "coef": "10%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「버섯 왕국」 컬렉션 등록 시 모험가 모자 해금, 아군 전체 경험치 +2%"
        ]
      },
      {
        "kind": "passive",
        "name": "모험의 동료",
        "desc": "아군 전체 회복량 +8%, 상태저항 +5%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「모험의 동료」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "모험의 가방",
        "desc": "아군 전체 경험치 +5%, 골드 +3%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 경험치 5%→7%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「모험가의 가방」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「모험의 동료」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 경험치 5%→7%",
      "5성: 궁극기 「버섯 왕국」 컬렉션 등록 시 모험가 모자 해금, 아군 전체 경험치 +2%"
    ],
    "flavor": "모험가의 가방에서 태어난 버섯 마법사. 지도 없이 길을 찾는다.",
    "art": "art/sr_popo.webp",
    "region": "이끼 숲의 종탑",
    "faction": "균열추적자"
  },
  {
    "id": 41,
    "name": "레비아스",
    "grade": "SSR",
    "gradeLabel": "전설",
    "type": "전투형",
    "attribute": "물",
    "race": "용족",
    "job": "고대용",
    "role": "원거리 딜러",
    "roleKey": "ranged",
    "position": "후열",
    "stats": {
      "hp": 2200,
      "atk": 323,
      "def": 150,
      "spd": 125.6,
      "crit": 24,
      "crit_dmg": 179,
      "acc": 103,
      "eva": 14,
      "eff_hit": 27,
      "eff_res": 25
    },
    "powerIndex": 1834.6,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "피해 감소",
      "value": "8%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "심해의 파동",
        "desc": "후열 1인에게 110% 피해, 30% 확률로 둔화.",
        "target": "후열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_ranged",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "해일 분출",
        "desc": "적 전열 2인 165% 피해, 둔화 2턴, 아군 물 속성 게이지 +10%.",
        "target": "적 전열 2인",
        "coef": "165%",
        "condition": "둔화 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "둔화",
        "link": "빙결 적에게 사용 시 회복 봉인 1턴",
        "animation": "active_ranged",
        "awakening": [
          "2성: 액티브 「해일 분출」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "심연 소용돌이",
        "desc": "적 전체에게 120% 피해, 둔화 적을 후열로 끌어내린다(1턴). 아군 물 속성 게이지 +15%.",
        "target": "적 전체",
        "coef": "120%",
        "condition": "둔화 적 2인 이상 존재 시",
        "duration": "위치 이동 1턴",
        "cooldown": 4,
        "status": "후열 이동·둔화 1턴 연장",
        "link": "아군 물 속성 3인 이상 편성 시 아군 전체 게이지 +10% 추가",
        "animation": "abyss_maelstrom",
        "awakening": [
          "4성: 끌어내린 적이 받는 피해 +12%(2턴)"
        ]
      },
      {
        "kind": "ultimate",
        "name": "심연의 해일",
        "desc": "적 전체 175% 피해, 둔화 적 1인당 +12%, 회복 봉인 1턴.",
        "target": "적 전체",
        "coef": "175%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_ranged",
        "awakening": [
          "5성: 궁극기 「심연의 해일」 궁극기 사용 후 둔화 적 전체 빙결 1턴(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "고대의 비늘",
        "desc": "받는 피해 -12%, 둔화 면역, 둔화 적 공격 시 피해 +20%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_ranged",
        "awakening": [
          "3성: 패시브 「고대의 비늘」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "심해의 군림",
        "desc": "아군 물 속성 공격력 +12%, 방어 +8%.",
        "target": "물 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_ranged",
        "awakening": [
          "4성: 팀 기여 「심해의 군림」 물 속성→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「해일 분출」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「고대의 비늘」 효과 +5%p",
      "4성: 팀 기여 「심해의 군림」 물 속성→아군 전체",
      "5성: 궁극기 「심연의 해일」 궁극기 사용 후 둔화 적 전체 빙결 1턴(전투당 1회)"
    ],
    "flavor": "심해 1만 미터에 사는 고대용. 배 위에서 들리는 노랫소리가 그의 숨결이다.",
    "art": "art/ssr_levias.webp",
    "region": "심연의 항구",
    "faction": "무명의 기록관"
  },
  {
    "id": 42,
    "name": "네크라스",
    "grade": "SSR",
    "gradeLabel": "전설",
    "type": "전투형",
    "attribute": "공허",
    "race": "언데드",
    "job": "해골왕",
    "role": "소환·제어",
    "roleKey": "summon",
    "position": "후열",
    "stats": {
      "hp": 2410,
      "atk": 291,
      "def": 171,
      "spd": 123.6,
      "crit": 20,
      "crit_dmg": 177,
      "acc": 103,
      "eva": 14,
      "eff_hit": 27,
      "eff_res": 25
    },
    "powerIndex": 1820.6,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "소환수 공격력",
      "value": "+10%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "망자의 손",
        "desc": "후열 1인에게 105% 피해, 30% 확률로 저주.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_summon",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "해골 소환",
        "desc": "적 2인 140% 피해, 아군 빈자리에 해골 병사(공격력 60%, 2턴) 소환.",
        "target": "적 2인",
        "coef": "140%",
        "condition": "소환수 2기 이상 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "저주",
        "link": "소환수 존재 시 계수 +15%",
        "animation": "active_summon",
        "awakening": [
          "2성: 액티브 「해골 소환」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "해골 방패진",
        "desc": "소환수 2기를 방패 진형으로 재배치한다. 2턴간 아군 후열이 받는 피해 20%를 대신 받고, 소환수 1기당 적 전체에게 60% 피해.",
        "target": "적 전체·아군 후열",
        "coef": "60% /소환수 1기",
        "condition": "소환수 2기 이상 생존 시",
        "duration": "2턴",
        "cooldown": 5,
        "status": "피해 대신 받기",
        "link": "아군 사망자 1인당 방패 진형 지속 +1턴, 소환수 사망 시 아군 후열 게이지 +10%",
        "animation": "bone_bulwark",
        "awakening": [
          "3성: 방패 진형 중 소환수 방어 +30%"
        ]
      },
      {
        "kind": "ultimate",
        "name": "불멸의 군세",
        "desc": "적 전체 150% 피해, 아군 사망자 1인당 해골 병사 1기 추가 소환.",
        "target": "적 전체",
        "coef": "150%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_summon",
        "awakening": [
          "5성: 궁극기 「불멸의 군세」 해골 병사 최대 3기, 3기 생존 시 궁극기 쿨타임 -2"
        ]
      },
      {
        "kind": "passive",
        "name": "죽음의 군주",
        "desc": "소환수 존재 시 자신 방어 +20%, 소환수 사망 시 체력 5% 회복.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_summon",
        "awakening": [
          "3성: 패시브 「죽음의 군주」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "망자의 왕좌",
        "desc": "아군 언데드·소환수 공격력 +12%, 소환수 지속 +1턴.",
        "target": "언데드·소환수",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_summon",
        "awakening": [
          "4성: 팀 기여 「망자의 왕좌」 언데드·소환수→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「해골 소환」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「죽음의 군주」 효과 +5%p",
      "4성: 팀 기여 「망자의 왕좌」 언데드·소환수→아군 전체",
      "5성: 궁극기 「불멸의 군세」 해골 병사 최대 3기, 3기 생존 시 궁극기 쿨타임 -2"
    ],
    "flavor": "천 년 전 멸망한 왕국의 해골왕. 왕좌만은 아직 버리지 못했다.",
    "art": "art/ssr_necras.webp",
    "region": "공허의 제단",
    "faction": "봉합사"
  },
  {
    "id": 43,
    "name": "볼트란",
    "grade": "SSR",
    "gradeLabel": "전설",
    "type": "전투형",
    "attribute": "번개",
    "race": "초월체",
    "job": "집행자",
    "role": "암살자",
    "roleKey": "melee",
    "position": "후열",
    "stats": {
      "hp": 2460,
      "atk": 316,
      "def": 166,
      "spd": 132.0,
      "crit": 23,
      "crit_dmg": 178,
      "acc": 103,
      "eva": 17,
      "eff_hit": 25,
      "eff_res": 25
    },
    "powerIndex": 1904.0,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "속도",
      "value": "+18%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "번개 창",
        "desc": "후열 1인에게 110% 피해, 감전 35%.",
        "target": "후열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "폭풍 처형",
        "desc": "후열 1인 210% 피해, 감전 대상 처치 시 게이지 100% 회복.",
        "target": "후열 1인",
        "coef": "210%",
        "condition": "감전 적 존재 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "감전",
        "link": "처치 시 게이지 100% 회복",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「폭풍 처형」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "감전 낙뢰",
        "desc": "적 2인에게 150% 피해, 감전 1턴. 감전된 적과 인접한 적 1인에게 감전이 연쇄된다. 자신 게이지 25% 즉시 회복.",
        "target": "적 2인 + 인접 1인",
        "coef": "150%",
        "condition": "재사용 대기시간 충족 시(조건 없음)",
        "duration": "감전 1턴",
        "cooldown": 3,
        "status": "감전 연쇄",
        "link": "감전 적을 처치하면 자신 게이지 100% 회복과 아군 번개 속성 공격력 +10%(3턴)",
        "animation": "thunder_chain",
        "awakening": [
          "5성: 연쇄된 감전이 2회까지 이어짐"
        ]
      },
      {
        "kind": "ultimate",
        "name": "천벌",
        "desc": "적 3인 190% 피해, 감전 2턴, 자신 속도 +25%(3턴).",
        "target": "적 3인",
        "coef": "190%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「천벌」 천벌 사용 후 다음 액티브 즉시 발동(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "폭풍의 심장",
        "desc": "속도 +18%, 감전 적 처치 시 공격력 +10%(3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「폭풍의 심장」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "폭풍의 집행",
        "desc": "아군 번개 속성 속도 +12%, 치명타 피해 +10%.",
        "target": "번개 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 종료",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「폭풍의 집행」 번개→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「폭풍 처형」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「폭풍의 심장」 효과 +5%p",
      "4성: 팀 기여 「폭풍의 집행」 번개→아군 전체",
      "5성: 궁극기 「천벌」 천벌 사용 후 다음 액티브 즉시 발동(전투당 1회)"
    ],
    "flavor": "폭풍의 이름으로 심판을 집행하는 초월체. 감정을 번개로 바꾼다.",
    "art": "art/ssr_voltran.webp",
    "region": "심연의 항구",
    "faction": "균열추적자"
  },
  {
    "id": 44,
    "name": "아르비엘",
    "grade": "SSR",
    "gradeLabel": "전설",
    "type": "전투형",
    "attribute": "빛",
    "race": "천사",
    "job": "수호천사",
    "role": "지원",
    "roleKey": "support",
    "position": "후열",
    "stats": {
      "hp": 2620,
      "atk": 239,
      "def": 182,
      "spd": 118.7,
      "crit": 19,
      "crit_dmg": 175,
      "acc": 103,
      "eva": 14,
      "eff_hit": 25,
      "eff_res": 29
    },
    "powerIndex": 1723.7,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "회복량",
      "value": "+15%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "빛의 깃",
        "desc": "후열 1인에게 100% 피해, 아군 최저 체력 1인 3% 회복.",
        "target": "후열 1인",
        "coef": "100%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_support",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "여섯 날개의 축복",
        "desc": "아군 전체 체력 18% 회복, 상태이상 2개 해제.",
        "target": "아군 전체",
        "coef": "18%",
        "condition": "아군 사망 1인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "회복",
        "link": "부활 대상에게 2턴 피해 면역",
        "animation": "active_support",
        "awakening": [
          "2성: 액티브 「여섯 날개의 축복」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "자비의 대가",
        "desc": "이번 라운드 피해를 받은 아군 1인의 잃은 체력 50%를 회복하고, 그 아군의 디버프 1개를 자신에게 옮겨 받는다.",
        "target": "아군 1인",
        "coef": "잃은 체력 50%",
        "condition": "이번 라운드 피해를 받은 아군 존재 시",
        "duration": "즉시 회복 / 디버프 이전",
        "cooldown": 4,
        "status": "디버프 이전",
        "link": "이전받은 디버프가 2개 이상이면 아군 전체 상태이상 저항 +15%(2턴)",
        "animation": "mercy_light",
        "awakening": [
          "3성: 디버프 이전 시 자신의 상태이상 1개도 함께 해제"
        ]
      },
      {
        "kind": "ultimate",
        "name": "천상의 성역",
        "desc": "아군 전체 3턴 받는 피해 -25%, 사망 아군 1인 부활(체력 30%).",
        "target": "아군 전체",
        "coef": "—",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_support",
        "awakening": [
          "5성: 궁극기 「천상의 성역」 부활 사용 후 아군 전체 보호막 15%"
        ]
      },
      {
        "kind": "passive",
        "name": "자비의 빛",
        "desc": "아군 전체 회복량 +15%, 자신 사망 시 아군 전체 체력 10% 회복.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_support",
        "awakening": [
          "3성: 패시브 「자비의 빛」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "빛의 성역",
        "desc": "아군 빛 속성 방어 +10%, 상태저항 +10%.",
        "target": "빛 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_support",
        "awakening": [
          "4성: 팀 기여 「빛의 성역」 빛 속성→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「여섯 날개의 축복」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「자비의 빛」 효과 +5%p",
      "4성: 팀 기여 「빛의 성역」 빛 속성→아군 전체",
      "5성: 궁극기 「천상의 성역」 부활 사용 후 아군 전체 보호막 15%"
    ],
    "flavor": "여섯 날개를 가진 천사. 지상에 내려온 이유를 스스로도 모른다.",
    "art": "art/ssr_arbiel.webp",
    "region": "봉합의 도서관",
    "faction": "무명의 기록관"
  },
  {
    "id": 45,
    "name": "키리온",
    "grade": "SSR",
    "gradeLabel": "전설",
    "type": "컬렉션형",
    "attribute": "바람",
    "race": "신수",
    "job": "설풍의 신수",
    "role": "수집·지원",
    "roleKey": "collection",
    "position": "후열",
    "stats": {
      "hp": 1510,
      "atk": 165,
      "def": 113,
      "spd": 110.5,
      "crit": 17,
      "crit_dmg": 170,
      "acc": 103,
      "eva": 14,
      "eff_hit": 25,
      "eff_res": 25
    },
    "powerIndex": 1133.5,
    "collectionRatio": 62.7,
    "uniqueStat": {
      "name": "회피",
      "value": "+6%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "서릿바람",
        "desc": "후열 1인에게 66% 피해, 20% 확률로 둔화.",
        "target": "후열 1인",
        "coef": "66%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_collection",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "설풍의 숨결",
        "desc": "아군 전체 속도 +12%(2턴), 체력 10% 회복.",
        "target": "아군 전체",
        "coef": "10%",
        "condition": "아군 회피 2회 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "회복",
        "link": "둔화 적에게 사용 시 회피 +5%",
        "animation": "active_collection",
        "awakening": [
          "2성: 액티브 「설풍의 숨결」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "ultimate",
        "name": "겨울의 포옹",
        "desc": "적 전체 90% 피해, 둔화 2턴, 아군 전체 회피 +10%(2턴).",
        "target": "적 전체",
        "coef": "90%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_collection",
        "awakening": [
          "5성: 궁극기 「겨울의 포옹」 컬렉션 등록 시 설풍 왕관 해금, 아군 전체 회피 +2%"
        ]
      },
      {
        "kind": "passive",
        "name": "신수의 가호",
        "desc": "아군 전체 회피 +6%, 둔화 저항 +15%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_collection",
        "awakening": [
          "3성: 패시브 「신수의 가호」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "설풍의 인도",
        "desc": "아군 전체 속도 +3%, 명중 +3%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_collection",
        "awakening": [
          "4성: 팀 기여 「수집의 기쁨」 속도·회피 3%→5%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「설풍의 숨결」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「신수의 가호」 효과 +5%p",
      "4성: 팀 기여 「수집의 기쁨」 속도·회피 3%→5%",
      "5성: 궁극기 「겨울의 포옹」 컬렉션 등록 시 설풍 왕관 해금, 아군 전체 회피 +2%"
    ],
    "flavor": "설원의 바람을 타고 나타나는 신수. 발자국이 남지 않는다.",
    "art": "art/ssr_kirion.webp",
    "region": "이끼 숲의 종탑",
    "faction": "봉합사"
  },
  {
    "id": 46,
    "name": "제라티온",
    "grade": "UR",
    "gradeLabel": "신격",
    "type": "전투형",
    "attribute": "빛",
    "race": "용족",
    "job": "절대군주",
    "role": "전열 딜러",
    "roleKey": "melee",
    "position": "전열",
    "stats": {
      "hp": 3080,
      "atk": 401,
      "def": 206,
      "spd": 136.0,
      "crit": 27,
      "crit_dmg": 193,
      "acc": 106,
      "eva": 20,
      "eff_hit": 30,
      "eff_res": 30
    },
    "powerIndex": 2367.0,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "치명타 피해",
      "value": "+15%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "천공의 검",
        "desc": "전열 1인에게 115% 피해, 표식 40%.",
        "target": "전열 1인",
        "coef": "115%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_melee",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "군주의 심판",
        "desc": "적 2인 185% 피해, 표식 대상 방어 무시 30%.",
        "target": "적 2인",
        "coef": "185%",
        "condition": "표식 적 2인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "표식",
        "link": "표식 3중첩 적에게 기절 1턴",
        "animation": "active_melee",
        "awakening": [
          "2성: 액티브 「군주의 심판」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "천공의 낙인",
        "desc": "적 3인에게 표식 2중첩을 부여하고 2턴간 표식 대상이 받는 피해 +12%.",
        "target": "적 3인",
        "coef": "표식 2중첩(피해 증폭 12%)",
        "condition": "아군 빛 속성 2인 이상 편성 시 범위 +1인",
        "duration": "2턴",
        "cooldown": 4,
        "status": "표식·피해 증폭",
        "link": "표식 대상이 이미 표식을 보유하면 즉시 60% 피해",
        "animation": "sky_brand",
        "awakening": [
          "4성: 표식 중첩 상한 4→5, 증폭 12%→15%"
        ]
      },
      {
        "kind": "active",
        "name": "군림의 일격",
        "desc": "표식 3중첩 이상인 적 1인에게 260% 피해(방어 50% 무시). 표식을 전부 소모하고, 소모 1중첩당 아군 빛 속성 게이지 +8%.",
        "target": "표식 적 1인",
        "coef": "260% · 방어 50% 무시",
        "condition": "대상 표식 3중첩 이상",
        "duration": "즉시",
        "cooldown": 4,
        "status": "표식 전부 소모",
        "link": "표식 5중첩 소모 시 추가로 적 전체 60% 피해",
        "animation": "sovereign_strike",
        "awakening": [
          "5성: 소모한 표식 1중첩당 아군 전체 게이지 +4% 추가"
        ]
      },
      {
        "kind": "ultimate",
        "name": "천공의 왕좌",
        "desc": "적 전체 210% 피해, 표식 1중첩당 +15%, 아군 빛 속성 공격력 +25%(3턴).",
        "target": "적 전체",
        "coef": "210%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_melee",
        "awakening": [
          "5성: 궁극기 「천공의 왕좌」 궁극기 사용 시 표식 적 전체 1턴 기절(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "절대자의 위엄",
        "desc": "표식 적 1인당 방어 +10%, 치명타 확률 +10%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_melee",
        "awakening": [
          "3성: 패시브 「절대자의 위엄」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "천공의 군림",
        "desc": "아군 빛 속성 공격력 +15%, 치명타 피해 +12%.",
        "target": "빛 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_melee",
        "awakening": [
          "4성: 팀 기여 「천공의 군림」 빛 속성→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「군주의 심판」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「절대자의 위엄」 효과 +5%p",
      "4성: 팀 기여 「천공의 군림」 빛 속성→아군 전체",
      "5성: 궁극기 「천공의 왕좌」 궁극기 사용 시 표식 적 전체 1턴 기절(전투당 1회)"
    ],
    "flavor": "천공을 다스리는 용족의 절대군주. 왕좌는 구름 위에 있다.",
    "art": "art/ur_zerathion.webp",
    "region": "봉합의 도서관",
    "faction": "균열추적자"
  },
  {
    "id": 47,
    "name": "발카르",
    "grade": "UR",
    "gradeLabel": "신격",
    "type": "전투형",
    "attribute": "공허",
    "race": "마족",
    "job": "예언자",
    "role": "제어",
    "roleKey": "control",
    "position": "후열",
    "stats": {
      "hp": 3000,
      "atk": 347,
      "def": 210,
      "spd": 130.3,
      "crit": 25,
      "crit_dmg": 190,
      "acc": 106,
      "eva": 17,
      "eff_hit": 34,
      "eff_res": 30
    },
    "powerIndex": 2191.3,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "버프 제거",
      "value": "2개/액티브"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "예언의 파편",
        "desc": "후열 1인에게 110% 피해, 40% 확률로 균열.",
        "target": "후열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_control",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "종말의 서장",
        "desc": "적 2인 170% 피해, 버프 2개 제거, 균열 2턴.",
        "target": "적 2인",
        "coef": "170%",
        "condition": "적 버프 2개 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "균열",
        "link": "봉인 성공 시 적 전체 균열 1턴",
        "animation": "active_control",
        "awakening": [
          "2성: 액티브 「종말의 서장」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "예정된 균열",
        "desc": "적 2인에게 3턴간 '균열'을 새긴다. 균열 대상은 턴마다 최대 체력 6% 피해를 받고 회복이 봉인된다.",
        "target": "적 2인",
        "coef": "최대 체력 6%/턴",
        "condition": "적 시너지 1개 이상 활성 시 범위 +1인",
        "duration": "3턴",
        "cooldown": 4,
        "status": "균열·회복 봉인",
        "link": "균열 대상이 버프를 얻으면 즉시 1턴 연장",
        "animation": "rift_script",
        "awakening": [
          "3성: 균열 피해 6%→8%"
        ]
      },
      {
        "kind": "active",
        "name": "서장의 마침표",
        "desc": "균열 적 전체의 균열을 터뜨려 잔여 턴×40% 피해. 터진 적 1인당 아군 전체 게이지 +10%, 적 시너지 봉인 1턴 연장.",
        "target": "균열 적 전체",
        "coef": "잔여 턴×40%",
        "condition": "균열 적 2인 이상 존재 시",
        "duration": "즉시",
        "cooldown": 5,
        "status": "균열 제거·봉인 연장",
        "link": "적 시너지가 전부 봉인되면 아군 전체 상태이상 저항 +20%(2턴)",
        "animation": "final_period",
        "awakening": [
          "4성: 터뜨린 적 1인당 아군 전체 체력 4% 회복"
        ]
      },
      {
        "kind": "ultimate",
        "name": "예정된 종말",
        "desc": "적 전체 200% 피해, 적 시너지·패시브 2턴 봉인, 아군 전체 게이지 +20%.",
        "target": "적 전체",
        "coef": "200%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_control",
        "awakening": [
          "5성: 궁극기 「예정된 종말」 시너지 봉인 성공 시 적 전체 균열 1턴"
        ]
      },
      {
        "kind": "passive",
        "name": "미래를 읽는 눈",
        "desc": "적 버프 제거 시 자신 게이지 +15%, 상태저항 +25%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_control",
        "awakening": [
          "3성: 패시브 「미래를 읽는 눈」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "종말의 예언",
        "desc": "아군 공허 속성 공격력 +15%, 상태이상 적중 +12%.",
        "target": "공허 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_control",
        "awakening": [
          "4성: 팀 기여 「종말의 예언」 공허→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「종말의 서장」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「미래를 읽는 눈」 효과 +5%p",
      "4성: 팀 기여 「종말의 예언」 공허→아군 전체",
      "5성: 궁극기 「예정된 종말」 시너지 봉인 성공 시 적 전체 균열 1턴"
    ],
    "flavor": "이미 끝난 미래를 읽는 예언자. 그래서 아무것도 바꾸지 않는다.",
    "art": "art/ur_balkar.webp",
    "region": "공허의 제단",
    "faction": "무명의 기록관"
  },
  {
    "id": 48,
    "name": "솔라디스",
    "grade": "UR",
    "gradeLabel": "신격",
    "type": "전투형",
    "attribute": "불",
    "race": "초월체",
    "job": "태양왕",
    "role": "전열 수호",
    "roleKey": "tank",
    "position": "전열",
    "stats": {
      "hp": 4000,
      "atk": 283,
      "def": 312,
      "spd": 112.4,
      "crit": 22,
      "crit_dmg": 190,
      "acc": 106,
      "eva": 17,
      "eff_hit": 30,
      "eff_res": 33
    },
    "powerIndex": 2385.4,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "부활",
      "value": "1회"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "태양 창",
        "desc": "전열 1인에게 110% 피해, 40% 확률로 화상.",
        "target": "전열 1인",
        "coef": "110%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_tank",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "불멸의 왕관",
        "desc": "자신 최대 체력 25% 보호막, 아군 전열 화상 면역 2턴, 도발 2턴.",
        "target": "아군 전열",
        "coef": "0%",
        "condition": "아군 전열 2인 이상 생존 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "보호막",
        "link": "화상 적 3인 이상 시 보호막 +10%",
        "animation": "active_tank",
        "awakening": [
          "2성: 액티브 「불멸의 왕관」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "불꽃 방패벽",
        "desc": "아군 전열 2인에게 자신 최대 체력 18%의 보호막을 부여한다. 보호막 보유 아군이 공격받으면 공격자에게 화상 1중첩.",
        "target": "아군 전열 2인",
        "coef": "자신 최대 체력 18%",
        "condition": "아군 전열 2인 이상 생존 시",
        "duration": "보호막 2턴",
        "cooldown": 4,
        "status": "보호막·화상 반격",
        "link": "아군 불 속성 2인 이상 편성 시 보호막 18%→24%",
        "animation": "flame_bulwark",
        "awakening": [
          "3성: 보호막이 남아 있는 동안 아군 전열 상태저항 +15%"
        ]
      },
      {
        "kind": "active",
        "name": "태양의 역화",
        "desc": "자신이 이번 전투에서 받은 피해의 30%를 누적해 두었다가 적 전체에 반사한다(최대 자신 최대 체력 40%). 사용 시 자신의 화상 해제.",
        "target": "적 전체",
        "coef": "누적 피해 30% (상한 최대 체력 40%)",
        "condition": "누적 피해가 최대 체력 10% 이상일 때",
        "duration": "즉시",
        "cooldown": 5,
        "status": "화상 해제·반사 피해",
        "link": "화상 적 1인당 반사 피해 +8%",
        "animation": "solar_reflect",
        "awakening": [
          "5성: 반사 후 아군 전열 보호막 10% 재부여"
        ]
      },
      {
        "kind": "ultimate",
        "name": "태양의 심판",
        "desc": "적 전체 190% 피해, 화상 2턴, 아군 전체 방어 +25%(3턴).",
        "target": "적 전체",
        "coef": "190%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_tank",
        "awakening": [
          "5성: 궁극기 「태양의 심판」 부활 시 적 전체 화상 2턴"
        ]
      },
      {
        "kind": "passive",
        "name": "불멸",
        "desc": "사망 시 1회 부활(체력 35%), 화상 피해 -50%.",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_tank",
        "awakening": [
          "3성: 패시브 「불멸」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "태양의 왕좌",
        "desc": "아군 불 속성 최대 체력 +12%, 방어 +10%.",
        "target": "불 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_tank",
        "awakening": [
          "4성: 팀 기여 「태양의 왕좌」 불 속성→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「불멸의 왕관」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「불멸」 효과 +5%p",
      "4성: 팀 기여 「태양의 왕좌」 불 속성→아군 전체",
      "5성: 궁극기 「태양의 심판」 부활 시 적 전체 화상 2턴"
    ],
    "flavor": "불타는 태양을 왕관으로 쓴 초월체. 죽음도 그를 두 번 이기지 못했다.",
    "art": "art/ur_solaris.webp",
    "region": "잿빛 회랑",
    "faction": "봉합사"
  },
  {
    "id": 49,
    "name": "카이베론",
    "grade": "UR",
    "gradeLabel": "신격",
    "type": "전투형",
    "attribute": "빛",
    "race": "초월체",
    "job": "재생의 신",
    "role": "지원",
    "roleKey": "support",
    "position": "후열",
    "stats": {
      "hp": 3350,
      "atk": 311,
      "def": 233,
      "spd": 125.4,
      "crit": 23,
      "crit_dmg": 190,
      "acc": 106,
      "eva": 17,
      "eff_hit": 30,
      "eff_res": 34
    },
    "powerIndex": 2194.4,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "회복량",
      "value": "+20%"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "재생의 빛",
        "desc": "후열 1인에게 105% 피해, 아군 최저 체력 1인 5% 회복.",
        "target": "후열 1인",
        "coef": "105%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_support",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "파멸과 재생",
        "desc": "아군 전체 체력 22% 회복, 아군 1인 사망 시 부활(체력 40%).",
        "target": "아군 전체",
        "coef": "22%",
        "condition": "아군 사망 1인 이상 시",
        "duration": "스킬 설명 표기",
        "cooldown": 4,
        "status": "회복",
        "link": "부활 후 아군 전체 회복 +10%",
        "animation": "active_support",
        "awakening": [
          "2성: 액티브 「파멸과 재생」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "순환의 고리",
        "desc": "아군 전체 체력을 평균화한다(최대 15%p 이동). 체력이 가장 낮은 아군에게 2턴간 재생(턴당 7%)을 부여한다.",
        "target": "아군 전체",
        "coef": "체력 15%p 이동 · 재생 7%/턴",
        "condition": "아군 체력 격차 25%p 이상일 때",
        "duration": "재생 2턴",
        "cooldown": 4,
        "status": "재생",
        "link": "재생 대상이 빛 속성이면 재생 7%→10%",
        "animation": "cycle_ring",
        "awakening": [
          "4성: 평균화 이동량 15%p→20%p"
        ]
      },
      {
        "kind": "active",
        "name": "새벽의 대가",
        "desc": "자신의 현재 체력 20%를 대가로 아군 1인을 부활시킨다(체력 30%). 부활한 아군은 2턴간 받는 피해 -15%.",
        "target": "사망 아군 1인",
        "coef": "부활 체력 30% / 대가 현재 체력 20%",
        "condition": "아군 사망 1인 이상 존재 시",
        "duration": "받는 피해 -15%(2턴)",
        "cooldown": 6,
        "status": "부활·피해 감소",
        "link": "부활 대상이 빛 속성이면 부활 체력 30%→40%",
        "animation": "dawn_price",
        "awakening": [
          "5성: 부활 시 아군 전체 체력 5% 회복"
        ]
      },
      {
        "kind": "ultimate",
        "name": "새벽의 순환",
        "desc": "아군 전체 3턴 받는 피해 -30%, 매 턴 체력 8% 회복, 적 전체 120% 피해.",
        "target": "아군 전체",
        "coef": "120%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_support",
        "awakening": [
          "5성: 궁극기 「새벽의 순환」 부활 대상에게 2턴 피해 면역 부여"
        ]
      },
      {
        "kind": "passive",
        "name": "순환의 법칙",
        "desc": "아군 사망 시마다 아군 전체 공격력 +8%(최대 3중첩), 자신 회복량 +20%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_support",
        "awakening": [
          "3성: 패시브 「순환의 법칙」 효과 +5%p"
        ]
      },
      {
        "kind": "team",
        "name": "새벽의 약속",
        "desc": "아군 빛 속성 회복량 +15%, 상태저항 +12%.",
        "target": "빛 속성",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_support",
        "awakening": [
          "4성: 팀 기여 「새벽의 약속」 빛 속성→아군 전체"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「파멸과 재생」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「순환의 법칙」 효과 +5%p",
      "4성: 팀 기여 「새벽의 약속」 빛 속성→아군 전체",
      "5성: 궁극기 「새벽의 순환」 부활 대상에게 2턴 피해 면역 부여"
    ],
    "flavor": "파멸 직후의 새벽을 관장하는 신. 끝을 보았기에 다시 시작한다.",
    "art": "art/ur_kaiveron.webp",
    "region": "봉합의 도서관",
    "faction": "균열추적자"
  },
  {
    "id": 50,
    "name": "아르케온",
    "grade": "LR",
    "gradeLabel": "태초",
    "type": "전투형",
    "attribute": "공허",
    "race": "초월체",
    "job": "공허 그 자체",
    "role": "만능",
    "roleKey": "omni",
    "position": "후열",
    "stats": {
      "hp": 4410,
      "atk": 483,
      "def": 320,
      "spd": 136.8,
      "crit": 30,
      "crit_dmg": 215,
      "acc": 110,
      "eva": 22,
      "eff_hit": 37,
      "eff_res": 37
    },
    "powerIndex": 3107.8,
    "collectionRatio": null,
    "uniqueStat": {
      "name": "상성 면역",
      "value": "전 속성"
    },
    "skills": [
      {
        "kind": "basic",
        "name": "빈자리의 손",
        "desc": "전열 1인에게 120% 피해, 적 버프 1개 제거.",
        "target": "전열 1인",
        "coef": "120%",
        "condition": "항상 사용 가능",
        "duration": "즉시",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "basic_omni",
        "awakening": [
          "1성: 체력·공격력·방어력·속도 +8%"
        ]
      },
      {
        "kind": "active",
        "name": "존재의 역전",
        "desc": "적 2인 190% 피해, 적 시너지 2턴 봉인, 아군 전체 게이지 +15%.",
        "target": "적 2인",
        "coef": "190%",
        "condition": "적 시너지 2개 이상 활성 시",
        "duration": "스킬 설명 표기",
        "cooldown": 3,
        "status": "봉인",
        "link": "봉인 성공 시 아군 전체 게이지 +10%",
        "animation": "active_omni",
        "awakening": [
          "2성: 액티브 「존재의 역전」 계수 +15%, 재사용 대기시간 -1"
        ]
      },
      {
        "kind": "active",
        "name": "기억의 봉합",
        "desc": "아군 1인의 봉인·상태이상 2개를 회수하고, 그 아군의 궁극기 재사용 대기시간을 1 감소시킨다. 회수 1개당 자신 게이지 +12%.",
        "target": "아군 1인",
        "coef": "상태이상 2개 회수 · 쿨타임 -1",
        "condition": "아군에게 봉인 또는 상태이상 존재 시",
        "duration": "즉시",
        "cooldown": 3,
        "status": "상태이상 회수·쿨타임 감소",
        "link": "회수한 상태이상을 적 1인에게 전이하면 80% 피해",
        "animation": "memory_suture",
        "awakening": [
          "4성: 회수량 2→3개"
        ]
      },
      {
        "kind": "active",
        "name": "빈자리의 선언",
        "desc": "적 전체의 시너지·소환수 효과를 2턴 무효화한다. 무효화 1개당 적 전체에게 40% 피해(최대 160%).",
        "target": "적 전체",
        "coef": "40%/무효화 1개 (최대 160%)",
        "condition": "적 시너지·소환수 1개 이상 활성 시",
        "duration": "2턴",
        "cooldown": 5,
        "status": "시너지·소환수 무효화",
        "link": "무효화로 소환수를 소멸시키면 아군 전체 게이지 +15%",
        "animation": "void_declaration",
        "awakening": [
          "5성: 무효화 지속 2→3턴, 상한 160%→200%"
        ]
      },
      {
        "kind": "ultimate",
        "name": "존재 이전의 공허",
        "desc": "적 전체 230% 피해, 적 전체 버프·시너지 2턴 봉인, 아군 전체 체력 15% 회복.",
        "target": "적 전체",
        "coef": "230%",
        "condition": "궁극 게이지 100% · 쿨타임 충족 시",
        "duration": "스킬 설명 표기",
        "cooldown": null,
        "status": "스킬 설명 표기",
        "link": "—",
        "animation": "ultimate_omni",
        "awakening": [
          "5성: 궁극기 「존재 이전의 공허」 궁극기 사용 후 3턴간 적 시너지 재활성화 불가(전투당 1회)"
        ]
      },
      {
        "kind": "passive",
        "name": "공허의 그릇",
        "desc": "모든 속성 상성 피해를 받지 않고, 적 시너지 1개당 공격력 +6%(최대 3중첩).",
        "target": "자신",
        "coef": "—",
        "condition": "상시(패시브)",
        "duration": "지속",
        "cooldown": null,
        "status": "—",
        "link": "—",
        "animation": "passive_omni",
        "awakening": [
          "3성: 패시브 「공허의 그릇」 효과 +5%p"
        ]
      },
      {
        "kind": "passive",
        "name": "존재의 잔향",
        "desc": "아군이 궁극기를 사용할 때마다 적 전체에게 '존재 흔들림'(방어 -8%, 2턴, 최대 2중첩)을 남긴다.",
        "target": "적 전체",
        "coef": "적 전체 방어 -8% / 2턴 / 최대 2중첩",
        "condition": "아군 궁극기 사용 시",
        "duration": "2턴(최대 2중첩)",
        "cooldown": null,
        "status": "적 전체 방어 -8% / 2턴 / 최대 2중첩",
        "link": "—",
        "animation": "echo_void",
        "awakening": [
          "5성: 궁극기 「존재 이전의 공허」 궁극기 사용 후 3턴간 적 시너지 재활성화 불가(전투당 1회)"
        ]
      },
      {
        "kind": "team",
        "name": "빈자리의 봉합",
        "desc": "아군 전체 공격·방어 +10%, 적 시너지 봉인 시 아군 전체 게이지 +8%.",
        "target": "아군 전체",
        "coef": "—",
        "condition": "군단 편성 시 발동",
        "duration": "전투 중",
        "cooldown": null,
        "status": "중첩: 중첩 불가 · 사망 시 유지",
        "link": "—",
        "animation": "team_omni",
        "awakening": [
          "4성: 팀 기여 「빈자리의 봉합」 아군 전체 능력 +10%→+12%"
        ]
      }
    ],
    "awakening": [
      "1성: 체력·공격력·방어력·속도 +8%",
      "2성: 액티브 「존재의 역전」 계수 +15%, 재사용 대기시간 -1",
      "3성: 패시브 「공허의 그릇」 효과 +5%p",
      "4성: 팀 기여 「빈자리의 봉합」 아군 전체 능력 +10%→+12%",
      "5성: 궁극기 「존재 이전의 공허」 궁극기 사용 후 3턴간 적 시너지 재활성화 불가(전투당 1회)"
    ],
    "flavor": "존재하기 이전의 공허. 네 개의 신격이 빈자리를 함께 엮을 때 비로소 형체를 얻는다.",
    "art": "art/lr_archeon.webp",
    "region": "공허의 제단",
    "faction": "무명의 기록관"
  }
];

export const CHARACTER_BY_ID: Record<number, Character> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
);

export const byGrade = (g: Grade) => CHARACTERS.filter((c) => c.grade === g);

export const GRADES: Grade[] = ['N', 'R', 'SR', 'SSR', 'UR', 'LR'];
export const ATTRIBUTES: Attribute[] = ['불', '물', '자연', '번개', '빛', '어둠', '대지', '바람', '공허'];

export const skillCountOf = (c: Character) => c.skills.length;
export const skillsOf = (c: Character, kind: SkillKind) => c.skills.filter((s) => s.kind === kind);
