"use client";

import { useState } from "react";
import { SearchForm, type StudentResult } from "@/components/search-form";
import { ResultCard } from "@/components/result-card";
import { AlertCircle, ShieldCheck, BookOpenCheck } from "lucide-react";

export default function HomePage() {
  const [results, setResults] = useState<StudentResult[]>([]);
  const [error, setError] = useState("");

  function handleResults(data: StudentResult[]) {
    setResults(data);
    setError("");
  }

  function handleError(msg: string) {
    setError(msg);
    setResults([]);
  }

  function handleClear() {
    setError("");
    setResults([]);
  }

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-blue-50/30">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white shadow-xs">
        <div className="mx-auto flex max-w-2xl items-center gap-3.5 px-4 py-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-600 shadow-sm">
            <BookOpenCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight text-balance">
              Hệ Thống Tra Cứu Học Phí
            </h1>
            <p className="text-xs sm:text-sm font-medium text-blue-700">
              Tra cứu nhanh, chính xác, bảo mật
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
        <SearchForm
          onResults={handleResults}
          onError={handleError}
          onClear={handleClear}
        />

        {/* Error message */}
        {error && (
          <div
            className="flex items-start gap-3 rounded-xl border-2 border-red-200 bg-red-50 p-4 shadow-xs"
            role="alert"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <p className="text-sm text-red-700 font-semibold">{error}</p>
          </div>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-medium text-slate-600">
                Tìm thấy{" "}
                <span className="inline-flex items-center justify-center rounded-full bg-orange-100 px-2.5 py-0.5 font-bold text-orange-700">
                  {results.length}
                </span>{" "}
                kết quả học phí
              </p>
            </div>
            {results.map((result, i) => (
              <ResultCard
                key={`${result.hoTen}-${result.lop}-${i}`}
                result={result}
                index={i}
              />
            ))}
          </div>
        )}

        {/* Security info notice */}
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-white/90 p-4 shadow-xs">
          <ShieldCheck className="h-5 w-5 shrink-0 text-blue-600 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <p className="font-bold text-slate-800 mb-0.5">Thông tin được bảo mật</p>
            <p>
              Hệ thống có giới hạn số lần tra cứu để đảm bảo an toàn dữ liệu. Mọi truy vấn đều được xử lý trên máy chủ bảo mật.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <p className="text-xs text-center text-slate-500">
            Được tạo bởi{" "}
            <a
              href="https://tracuuhp.vercel.app/"
              target="_blank"
              className="font-semibold text-blue-600 hover:text-blue-800 underline"
              rel="noopener noreferrer"
            >
              Hệ thống tra cứu HP
            </a>{" "}
            năm 2026
          </p>
        </div>
      </footer>
    </main>
  );
}
