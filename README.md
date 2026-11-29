# 무명록 (MUMYEONGNOK) V6.0 — 웹/PWA 프로토타입

세계관 「이음」·기획 방향 「봉합사」·아트 디렉션 「반딧불 도서관」.
모바일 가로모드 20:9(2400×1080) 기준 카드 수집형 턴제 전략 RPG의 **1·2단계**(기본 개발 환경 + 수집 시스템) 구현물이다.

- 추가 개발비 **0원** · 신규 유료 서비스 **0건** · AI API 호출 **0회**(플레이 중 외부 호출 없음)
- 외부 폰트·CDN 미사용(오프라인 동작), 이미지 생성·외주 **0회**
- 정식 배포는 대표 승인 전이므로 **로컬 빌드·검증까지만** 수행했다.

## 실행

```bash
cd work/mumyeongnok
export PATH=/workspace/work/.node/bin:$PATH
npm install        # 최초 1회
npm run dev        # http://localhost:5180/?dev=1
npm run build      # 타입 검사 + 프로덕션 빌드(dist/)
npm run preview    # 빌드 결과 확인 (http://localhost:4180)
```

- `?dev=1` : 테스트용 재화 충전·UR 재료 지급이 설정 화면에 나타난다(제26장: 내부 프로토타입 전용).
- `?sheet=1` : 50종 카드 아트 확인용 시트(개발 확인용).

## 테스트

```bash
npm test                                   # Vitest 단위·통합 68개
python3 tests/e2e/run_e2e.py               # Playwright 실브라우저 E2E 39개 (20:9·19.5:9·16:9·4:3·21:9)
```

E2E는 `dist/`를 로컬 http로 띄워 실제 클릭으로 검증하고, `screenshots/`에 20:9 화면 캡처를 남긴다.
샌드박스에 Chromium 공유 라이브러리(nspr/nss/atk 등)가 없을 때를 위해 `tools/.cache/`에 로컬 라이브러리를 두고
`run_e2e.py`가 `LD_LIBRARY_PATH`로 자동 사용한다(시스템에 라이브러리가 있으면 없어도 무관).

## 구조

```
src/
  data/characters.ts     50종 캐릭터·272개 스킬 (제7·14장) ※자동 생성 파일
  data/config.ts         등급·확률·합성·각성·컬렉션 상한 (제8·11·12·13·20장)
  data/collections.ts    컬렉션 10종류 45개 정의 (제20장)
  engine/game.ts         소환·보호·합성·태초·각성·컬렉션·일일보급 (순수 함수)
  engine/save.ts         localStorage 저장·해시 무결성·백업 복구·마이그레이션 (제30장)
  engine/types.ts        저장 스키마(+V6.2/V6.3 예약 구조)
  types/index.ts         공용 타입 진입점·확장 예약 타입
  screens/*.tsx          타이틀·로비·소환·도감·상세·합성·태초·각성·컬렉션·설정
  components/CardArt.tsx 기존 원화 7종 + 데이터 기반 페이퍼컷 아트 43종
tools/gen_characters.py  characters_50.json + extra_skills.json → characters.ts
tools/extra_skills.json  제14장 확장 스킬 22종·팀 효과 고유화
tests/unit/*.test.ts     단위·통합 테스트
tests/e2e/run_e2e.py     Playwright E2E + 스크린샷
docs/IMPL_REPORT.md      구현·검증 상세 보고
```

## 데이터 재생성

```bash
python3 tools/gen_characters.py
```
`work/myth-origin-v4/data/characters_50.json`(명단·등급·기본 5능력)과 `tools/extra_skills.json`(등급별 확장 스킬)을 합쳐
`src/data/characters.ts`를 만든다. 명단·명칭·수량은 대표 확정 사항이므로 임의 변경하지 않는다.

## 저장 데이터

`localStorage`의 `mumyeongnok.v6.save`에 `{v, hash, payload, savedAt}` 형태로 저장하고,
불러올 때 해시를 검증한다. 손상·변조 시 `...save.backup`(직전 정상본)으로 복구하고, 둘 다 깨졌으면 새 기록으로 시작한다.

## 배포 (무료 테스트 주소)

- 라이브: <https://mungcare-lab.github.io/mumyeongnok/> (저장소 `mungcare-lab/mumyeongnok`, Pages 소스 `gh-pages` 브랜치 `/`)
- `vite.config.ts`의 `base`는 이 배포본에서 `'/mumyeongnok/'`이다(로컬 `work/mumyeongnok`은 `'./'`).
- 갱신 방법:
  ```bash
  npm run build
  # dist/ 내용을 gh-pages 브랜치 루트로 커밋·푸시 (.nojekyll 포함)
  ```
- 서비스 워커 캐시 이름(`public/sw.js`의 `CACHE`)을 새 빌드마다 올려야 방문자에게 새 버전이 즉시 보인다.
