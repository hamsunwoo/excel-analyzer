# Data Analysis Summary UI TODO

## 기능 요구사항
- [x] 날짜 범위 선택 인터페이스 (시작일, 종료일)
- [x] Granularity 선택 (daily, weekly, monthly 등)
- [x] API 호출 기능 (http://127.0.0.1:8000/api/v1/summary)
- [x] 분석 결과 마크다운 렌더링
- [x] 로딩 상태 표시
- [x] 에러 처리
- [x] 메시 그라디언트 배경 디자인 유지
- [x] 반응형 디자인

## 완료 항목
- [x] 기존 API 구조 파악


## 파일 업로드 기능 추가
- [x] 드래그앤드롭 파일 업로드 UI
- [x] xlsx, xls, csv 파일 형식 지원
- [x] 파일 업로드 API 엔드포인트
- [x] 파일 파싱 및 분석 백엔드 로직
- [x] 업로드된 파일 분석 결과 표시


## UI 개선
- [x] 텍스트 색상 검정색으로 변경


## UI 정리 및 API 연결
- [x] 백엔드 라우터에서 excel.uploadFile 제거
- [x] Home.tsx에서 tRPC 호출 제거
- [x] 사용자 API (POST /api/v1/summary)와 직접 연결
- [x] 파일 업로드 시 multipart/form-data로 전송
