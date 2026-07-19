# Jinwoo Kim — Applied AI Engineer Portfolio

웹 제품을 만들던 경험을 바탕으로, LLM/RAG를 실제 서비스 문제에 연결하고 **검색·답변·평가 실패를 설명할 수 있는 Applied AI Engineer**를 준비하고 있습니다.

## Featured Project — gongo-rag

한국어 정부 지원사업 공고문을 검색하고, 근거를 인용해 답하며 근거가 없을 때는 답변을 거절하는 RAG 프로젝트입니다.

| 항목 | 내용 |
|---|---|
| 해결하려는 문제 | 긴 공고문에서 신청 자격·지원 금액·기한을 빠르게 찾고 근거와 함께 답하기 |
| 현재 구현 | PDF 추출, chunking, 직접 구현한 BM25, 한국어 SBERT 의미 검색, 근거 답변, 골든셋 36문항, Hit@k·no-answer 평가 |
| 현재 상태 | v0 기준선 완료, 현업형 검색·평가 구조로 전환 중 |
| 다음 구조 | LangChain, ChromaDB, Kiwi BM25, RRF, CrossEncoder reranking, LangGraph, Ragas, FastAPI, Docker |
| 현재 한계 | BM25 Hit@3 16/30은 dev/test 분리 전 탐색 결과이며 최종 성능이 아님 |

- [프로젝트 코드·실행 방법](https://github.com/hamjinoo/gongo-rag)
- [RAG 전체 그림·12주 실행 지도](https://github.com/hamjinoo/ai-engineer-study/blob/main/rag/RAG-%EC%A0%84%EC%B2%B4%EC%A7%80%EB%8F%84.md)
- [학습·개념·면접 준비 근거](https://github.com/hamjinoo/ai-engineer-study)

이 프로젝트에서 보여주려는 핵심은 라이브러리 목록이 아니라 다음의 개선 과정입니다.

```text
고정 평가셋
→ BM25·embedding 기준선
→ 한국어 hybrid 검색
→ reranking 전후 비교
→ 근거 부족 시 재검색·거절
→ 검색 실패와 답변 실패를 분리한 평가
```

## Repository Guide

| 저장소 | 역할 |
|---|---|
| [`gongo-rag`](https://github.com/hamjinoo/gongo-rag) | 대표 프로젝트의 코드, 테스트, 골든셋, 실험 |
| [`ai-engineer-study`](https://github.com/hamjinoo/ai-engineer-study) | RAG 학습 지도, 개념 설명, LLM 원리 학습 |
| `portfolio` | 대표 결과와 기존 제품 개발 경험을 연결하는 허브 |

## Product Engineering Projects

기존 프론트엔드·백엔드 프로젝트는 AI 기능을 실제 사용자 흐름에 연결할 수 있는 제품 개발 기반을 보여줍니다.

### FlowSync — SaaS Landing Page

**Stack**: Next.js, Tailwind CSS, TypeScript

전환을 고려한 workflow automation SaaS 랜딩 페이지입니다. Hero, 가격표, 후기, 다크 모드와 반응형 레이아웃을 구현했습니다.

[`landing-page/`](./landing-page)

### Analytix — SaaS Admin Dashboard

**Stack**: Next.js, Tailwind CSS, Recharts, TypeScript

KPI 카드, 데이터 테이블, 여러 형태의 차트와 반응형 사이드바를 포함한 analytics dashboard입니다.

[`saas-dashboard/`](./saas-dashboard)

### TabFlow — Chrome Extension

**Stack**: Chrome Manifest V3, Vanilla JavaScript

탭 검색, 중복 감지, 도메인 그룹화와 키보드 탐색을 제공하는 탭 관리 확장 프로그램입니다.

[`chrome-extension/`](./chrome-extension)

### Stripe Subscription API

**Stack**: Node.js, Express 5, Stripe API

JWT 인증, Stripe Checkout, webhook, customer portal과 구독 lifecycle을 다루는 API 프로젝트입니다.

[`stripe-api/`](./stripe-api)

### PriceHawk — Scraping & Automation Dashboard

**Stack**: Next.js, Tailwind CSS, Recharts, TypeScript

경쟁사 가격 추적, 이력 차트, 알림, scheduler와 CSV export 흐름을 담은 dashboard입니다.

[`scraping-dashboard/`](./scraping-dashboard)

## Technical Focus

| 영역 | 현재 근거 | 다음 적용 |
|---|---|---|
| Applied AI | Python, RAG, BM25, embeddings, 직접 평가 | hybrid retrieval, reranking, Ragas |
| AI orchestration | Python 함수 기반 RAG | LangChain, LangGraph |
| Backend | Node.js, Express | FastAPI |
| Frontend | React, Next.js, TypeScript, Tailwind CSS | RAG 결과·근거 화면 |
| Delivery | Vercel 프로젝트 구조 | Docker 기반 RAG 실행 환경 |

## Contact

**Jinwoo Kim**

Applied AI / AI Product Engineer
