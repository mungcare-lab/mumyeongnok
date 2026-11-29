# 무명록 (MUMYEONGNOK) V6.4 — 웹/PWA 프로토타입 (3단계)

세계관 「이음」·기획 방향 「봉합사」·아트 디렉션 「반딧불 도서관」.
카드 수집형 턴제 전략 RPG의 **1·2단계(수집 시스템)** 와 **3단계(전투·필드·유물·보스)** 프로토타입이다.

- 추가 개발비 **0원** · 신규 유료 서비스 **0건** · 인게임 AI API 호출 **0회**
- 외부 폰트·CDN·음원 미사용(오프라인 동작). 효과음은 Web Audio 합성, 아트는 `public/art/` 50종 + 데이터 SVG
- 정식 배포는 대표 승인 전이므로 **로컬 빌드·검증까지만** 수행했다.

## 실행

```bash
cd work/mumyeongnok
export PATH=/workspace/work/.node/bin:$PATH
npm install        # 최초 1회
npm run dev        # http://localhost:5180/?dev=1
npm run build      # 아트 매니페스트 생성 + 타입 검사 + 프로덕션 빌드(dist/)
npm run preview    # 빌드 결과 확인 (http://localhost:4180)
```

- `?dev=1` : 테스트용 재화·카드·재료·유물 지급, Lv.9/10, 보스 해금 버튼이 설정 화면에 나타난다(제26장: 내부 프로토타입 전용).
- `?sheet=1` : 50종 카드 아트 확인용 시트(개발 확인용).

## V6.4 모바일 UI

- 고정 2400×1080 스테이지 축소 방식을 폐기하고 `100dvw × 100dvh` + `env(safe-area-inset-*)` 반응형 레이아웃으로 전환.
- 문서 가로 스크롤 0, 패널 내부 스크롤만 허용. 844×390·915×412·800×360·1024×768·2340×1080·2400×1080에서 잘림 0 검증.
- 상단 전체화면(⛶) 버튼, 게임 시작 시 `requestFullscreen()` + `orientation.lock('landscape')` 시도(미지원 브라우저는 무시).
- 세로 진입 시 차단 경고 대신 닫을 수 있는 회전 안내 배너 + 1열 플레이 가능 레이아웃.
- 타이틀: 게스트로 시작 / 이어하기 / 로그인·회원가입(준비 중, 가짜 성공 없음) / 게임 설정 / 이용약관·개인정보처리방침.
- 로비: 우측 상시 공지 패널 제거 → 메인 퀘스트·필드 사냥·필드 보스·던전/콘텐츠·성장 현황·바로가기. 공지는 상단 📜 모달.
- 확률 안내: 상단 ℹ️ 전용 모달 + 설정 탭. 소환·개별 캐릭터·승급·태초/천장·각성·필드 몬스터 드롭·보물상자·유물/재료 드롭·전투 상수를 실제 코드에서 표시.
- 카드: `public/art/{id}.webp` 또는 `art/{파일}` 자동 로드. 미획득은 실제 일러스트 `brightness(0)` 실루엣 + 무채색 + 자물쇠, 획득은 풀컬러 + 등급 프레임 + 속성 문장 + 수량/각성(N 등급 발광 없음). 소환 NEW는 실루엣→컬러 전환.

## 3단계 구현

- **공통 전투 엔진**: 행동 게이지(속도/10, 100에서 행동, 라운드당 최대 2행동) · 쿨타임 · 결의(공격 +15/피격 +8, 100에서 궁극기) · 상태이상 16종 · 속성 상성 1.08/0.95 · 피해 계수 0.40배 · 평균 6~9라운드 · 무한 회복/영구 행동불가 방지 · 3대3/5대5 데이터 구조.
- **50종 272스킬**: 텍스트/구조 필드 → 기본·액티브·궁극·패시브·팀 기여 효과로 기계적 컴파일(해석 실패 0). 패시브 조건, 팀 오라, 상태이상·버프·회복·보호막·부활·정화 실제 발동.
- **필드**: 초록빛 고대 숲 1지역 · 사냥터 3곳(일반/위험/정예) · 필드 보스 1종 · 몬스터 20종 · 재출현 쿨타임(저장 유지) · 희귀 출현 · 탐험도 25/50/75/100% 보상 · 숨겨진 장소.
- **채집/보물상자**: 채집 5곳(재생성 쿨타임) · 보물상자 4등급(열쇠·과금 없음).
- **유물/제작**: 유물 30종(6슬롯 × 5등급, 5세트, 2/4/6세트 효과) · 재료 20종 · 기억의 공방 확정 제작 · 부족 재료 획득처 이동 · 캐릭터당 6슬롯 무료 장착/해제/비교(전투력 실시간).
- **필드 보스**: 정예 2회 처치 후 출현, 강공격 예고 · 70%/45% 구간 보호막·부하 소환 · 보호막 파괴 시 약점 노출 · 20% 광폭화 · 10라운드부터 분노(공격력 증가) · 회복 방해.
- **연출**: 승급 합성(R/SR 2.7초·SSR 4.2초·UR 6.2초), 태초 8초 시퀀스(암전→부양→마법진→결합→균열→공개), 각성 별 증가. **결과 선확정·저장 후 연출만 재생**, 스킵 가능, 설정에서 효과음/진동/이펙트 품질 토글.
- **Lv.10 자동전투·자동사냥** 무료 해금(9 이하 잠금). 자동사냥은 화면 활성 상태에서 같은 사냥터를 반복.

## 테스트

```bash
npm test                                   # Vitest 단위·통합 140개 (14파일)
python3 tests/e2e/run_e2e.py               # Playwright 실브라우저 E2E 176개
```

E2E는 `dist/`를 로컬 http로 띄워 실제 클릭으로 검증하고, `screenshots/`에 20:9·모바일 화면을 남긴다.
샌드박스에 Chromium 공유 라이브러리(nspr/nss/atk 등)가 없을 때를 위해 `tools/.cache/`의 로컬 라이브러리를
`run_e2e.py`가 `LD_LIBRARY_PATH`로 자동 사용한다.

## 구조

```
src/
  data/characters.ts     50종 캐릭터·272개 스킬 (제7·14장) ※자동 생성 파일, art 50종 연결
  data/artManifest.ts    public/art/{id}.webp 존재 목록 (빌드 시 자동 생성)
  data/config.ts         등급·확률·합성·각성·컬렉션 상한
  data/collections.ts    컬렉션 10종류 45개
  data/relics.ts         유물 30종·6슬롯·5세트·제작법·드롭 확률
  data/materials.ts      제작 재료 20종·획득처
  data/monsters.ts       몬스터 20종 + 필드 보스 1종
  data/field.ts          지역 1·사냥터 3·채집 5·보물상자 4·탐험도 보상
  engine/game.ts         소환·보호·합성·태초·각성·컬렉션·일일보급
  engine/save.ts         localStorage 저장·해시 무결성·백업 복구·마이그레이션
  engine/skill.ts        272개 스킬 → 전투 효과 컴파일러
  engine/combat.ts       공통 전투 엔진(3대3/5대5·상태이상·보스 패턴)
  engine/power.ts        전투력·유물·세트·시너지·팀 기여 합산
  engine/relics.ts       유물 제작·장착·비교·드롭 등급
  engine/field.ts        사냥·드롭·채집·탐험도·보스·편성·자동사냥
  engine/status.ts       상태이상 16종 정의
  effects/audio.ts       Web Audio 합성 효과음(외부 음원 0)
  components/            CardArt·CardTile·MonsterArt·RitualFX·ProbabilityPanel·Modals
  screens/*.tsx          타이틀·로비·소환·도감·상세·합성·태초·각성·컬렉션·설정
                         필드·군단 편성·기억의 공방·유물 장착·전투
tools/gen_characters.py  characters_50.json + extra_skills.json + art_manifest.json → characters.ts
tools/gen_art_manifest.mjs  public/art → src/data/artManifest.ts
tools/art_manifest.json  43종 일러스트 매핑
tests/unit/*.test.ts     단위·통합 140개
tests/e2e/run_e2e.py     Playwright E2E 176개 + 스크린샷
docs/IMPL_REPORT.md      구현·검증 상세 보고
```

## 데이터 재생성

```bash
python3 tools/gen_characters.py
node tools/gen_art_manifest.mjs
```
`work/myth-origin-v4/data/characters_50.json`(명단·등급·기본 능력) + `tools/extra_skills.json`(확장 스킬) +
`tools/art_manifest.json`(일러스트 매핑)을 합쳐 `src/data/characters.ts`를 만든다. 명단·명칭·수량은 대표 확정 사항이므로 임의 변경하지 않는다.

## 저장 데이터

`localStorage`의 `mumyeongnok.v6.save`에 `{v, hash, payload, savedAt}` 형태로 저장하고 불러올 때 해시를 검증한다.
손상·변조 시 `...save.backup`으로 복구한다. 저장 항목: 카드·재화·천장·컬렉션·군단 편성(5)·캐릭터별 유물 6슬롯·
유물/재료 인벤토리·몬스터 도감·필드 진행(탐험도·사냥 횟수·보스·채집/출현 쿨타임)·전투 기록.

## 알려진 한계 (완료로 보고하지 않음)

1. 몬스터 20종 아트는 개별 일러스트가 아니라 데이터 기반 SVG 실루엣이다.
2. 프로토타입 범위: 지역 1/사냥터 3/몬스터 20/유물 30/재료 20 (정식 목표 10/50+/300/300/120+).
3. 유물 강화·분해·재료 가공, 유물 세트 4·6세트 UI는 미구현(세트 효과 계산은 구현).
4. 스토리·던전·퀘스트·상점·업적, 음악, 서버·결제·계정 연동 미구현.
5. 자동사냥은 화면이 켜진 동안만 동작하며 오프라인 보상은 없다.
6. iOS·Android 실기기 검증은 하지 않았고 Chromium 뷰포트로만 확인했다.

## 배포 (무료 테스트 주소)

- 라이브: <https://mungcare-lab.github.io/mumyeongnok/> (저장소 `mungcare-lab/mumyeongnok`, Pages 소스 `gh-pages` 브랜치 `/`)
- `vite.config.ts`의 `base`는 이 배포본에서 `'/mumyeongnok/'`이다(로컬 `work/mumyeongnok`은 `'./'`).
- 갱신 방법:
  ```bash
  npm run build
  # dist/ 내용을 gh-pages 브랜치 루트로 커밋·푸시 (.nojekyll 포함)
  ```
- 서비스 워커 캐시 이름(`public/sw.js`의 `CACHE`)을 새 빌드마다 올려야 방문자에게 새 버전이 즉시 보인다.
