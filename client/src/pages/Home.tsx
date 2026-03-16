"use client";

import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/* =========================
   타입 정의
========================= */
interface AnalysisResponse {
  summary: string;
  kpis?: Record<string, any>;
}

/* =========================
   Home Component
========================= */
export default function Home() {
  /** 날짜 / 옵션 */
  const [startDate, setStartDate] = useState("2024-05-02");
  const [endDate, setEndDate] = useState("2024-05-19");
  const [granularity, setGranularity] = useState("daily");

  /** 결과 / 상태 */
  const [analysisResult, setAnalysisResult] =
    useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  /** 파일 업로드 */
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /* =========================
     1️⃣ 요약 조회 (GET)
  ========================= */
  const handleFetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/v1/summary?start_date=${startDate}&end_date=${endDate}&granularity=${granularity}`,
        { method: "GET" }
      );

      if (!response.ok) {
        throw new Error(`API 오류: ${response.status}`);
      }

      const data: AnalysisResponse = await response.json();
      setAnalysisResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "분석 중 오류가 발생했습니다."
      );
      setAnalysisResult(null);
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, granularity]);

  /* =========================
     2️⃣ 파일 분석 (POST)
  ========================= */
  const handleAnalyzeFile = useCallback(async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `http://127.0.0.1:8000/api/v1/summary?start_date=${startDate}&end_date=${endDate}&granularity=${granularity}`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(`API 오류: ${response.status}`);
      }

      const data: AnalysisResponse = await response.json();
      setAnalysisResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "파일 분석 중 오류가 발생했습니다."
      );
      setAnalysisResult(null);
    } finally {
      setIsLoading(false);
    }
  }, [file, startDate, endDate, granularity]);

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen mesh-gradient">
    <main className="max-w-3xl mx-auto p-8 space-y-6">
      <h1 className="text-2xl font-bold">📊 일별 리포트 분석</h1>

      {/* 날짜 설정 */}
      <section className="flex gap-4 items-end">
        <div>
          <label className="text-sm">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-white border px-2 py-1 rounded w-full"
          />
        </div>

        <div>
          <label className="text-sm">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-white border px-2 py-1 rounded w-full"
          />
        </div>

        <Button onClick={handleFetchSummary} disabled={isLoading}>
          요약 조회
        </Button>
      </section>

      {/* 파일 업로드 */}
      <section className="bg-white space-y-3 border p-4 rounded">
        <h2 className="bg-white font-semibold">📎 파일 업로드 분석</h2>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const selectedFile = e.target.files?.[0] ?? null;
            setFile(selectedFile);
          }}
        />

        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            파일 선택
          </Button>

          <Button
            onClick={handleAnalyzeFile}
            disabled={!file || isLoading}
          >
            {isLoading ? "분석 중..." : "파일 분석"}
          </Button>
        </div>

        {file && (
          <p className="text-sm text-gray-600">
            선택된 파일: <strong>{file.name}</strong>
          </p>
        )}
      </section>

      {/* 결과 */}
      <section className="bg-white border p-4 rounded min-h-[120px]">
        <h2 className="font-semibold mb-2">🧠 분석 결과</h2>

        {isLoading && <p>로딩 중...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {analysisResult && (
          <div className="bg-white-50 p-4 rounded text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
            {analysisResult.summary?.replace(/\\n/g, "\n")}
          </div>
        )}



        {!analysisResult && !isLoading && !error && (
          <p className="text-gray-400">결과가 여기에 표시됩니다.</p>
        )}
      </section>
    </main>
    </div>
  );
}
