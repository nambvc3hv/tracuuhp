"use client";

import { useState, useCallback } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { StudentResult } from "@/components/search-form";
import {
  User,
  BookOpen,
  Calendar,
  Banknote,
  FileText,
  MessageSquare,
  CircleCheckBig,
  Clock,
  QrCode,
  Copy,
  Check,
  X,
  Download,
  Eye,
  EyeOff,
} from "lucide-react";

interface ResultCardProps {
  result: StudentResult;
  index: number;
}

function isPaidStatus(status: string): boolean {
  if (!status) return false;
  const normalized = status.toLowerCase().trim();
  return (
    normalized.includes("xong") ||
    normalized.includes("hoàn") ||
    normalized.includes("đã") ||
    normalized.includes("done") ||
    normalized.includes("paid")
  );
}

function isUnpaidStatus(status: string): boolean {
  if (!status) return false;
  const normalized = status.toLowerCase().trim();
  return (
    normalized.includes("chưa") ||
    normalized.includes("pending") ||
    normalized.includes("chờ") ||
    normalized.includes("thiếu") ||
    normalized.includes("nợ")
  );
}

function formatCurrency(raw: string): { formatted: string; hasCurrency: boolean } {
  if (!raw || !raw.trim()) return { formatted: "---", hasCurrency: false };
  const trimmed = raw.trim();
  // Strip commas, dots, spaces, and currency text to see if it's purely numeric
  const digitsOnly = trimmed.replace(/[.,\s]/g, "").replace(/(vnđ|vnd|đ|dong|đồng)$/i, "");
  if (/^\d+$/.test(digitsOnly) && digitsOnly.length > 0) {
    const num = Number(digitsOnly);
    if (!Number.isNaN(num)) {
      return {
        formatted: num.toLocaleString("vi-VN"),
        hasCurrency: true,
      };
    }
  }
  return { formatted: trimmed, hasCurrency: false };
}

function CopyableTransferBox({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [value]);

  if (!value) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 shadow-xs">
      <div className="flex items-start gap-3 min-w-0">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs">
          <FileText className="h-5 w-5" />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            Nội dung chuyển khoản
          </span>
          <span className="font-mono text-sm sm:text-base font-bold text-slate-900 break-words">
            {value}
          </span>
        </div>
      </div>

      <Button
        type="button"
        size="sm"
        onClick={handleCopy}
        className={`h-9 shrink-0 gap-1.5 px-4 font-semibold text-white shadow-sm transition-all active:scale-95 cursor-pointer ${
          copied
            ? "bg-emerald-600 hover:bg-emerald-700"
            : "bg-orange-600 hover:bg-orange-700"
        }`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" />
            <span>Đã sao chép!</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span>Sao chép</span>
          </>
        )}
      </Button>
    </div>
  );
}

function QrCodeViewer({ src, isPaid }: { src: string; isPaid: boolean }) {
  const [showModal, setShowModal] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [showQrWhenPaid, setShowQrWhenPaid] = useState(false);
  const imageSrc = `/api/qr?url=${encodeURIComponent(src)}`;

  const handleDownload = useCallback(async () => {
    try {
      const response = await fetch(imageSrc);
      if (!response.ok) throw new Error("QR image request failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "qrcode-hocphi.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      window.open(src, "_blank", "noopener,noreferrer");
    }
  }, [imageSrc, src]);

  if (isPaid && !showQrWhenPaid) {
    return (
      <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-4 text-center">
        <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
          <CircleCheckBig className="h-6 w-6" />
        </div>
        <p className="text-sm font-bold text-emerald-800">
          Học phí đợt này đã được thanh toán hoàn tất!
        </p>
        <p className="mt-1 text-xs text-emerald-700">
          Mã QR chuyển khoản đang được thu gọn để tránh phụ huynh quét nhầm lần 2.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowQrWhenPaid(true)}
          className="mt-3 gap-1.5 border-emerald-300 bg-white text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          Vẫn xem mã QR
        </Button>
      </div>
    );
  }

  if (imageFailed) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50/50 py-5 px-4">
        <div className="flex items-center gap-2 text-red-700">
          <QrCode className="h-4 w-4" />
          <span className="text-sm font-bold">QR Code Chuyển Khoản</span>
        </div>
        <div className="flex h-48 w-56 items-center justify-center rounded-xl border border-red-300 bg-white p-4 text-center text-sm text-red-600">
          Không thể tải mã QR. Vui lòng thử lại hoặc chuyển khoản theo nội dung bên trên.
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-orange-200 bg-gradient-to-b from-orange-50/50 to-white p-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 mx-auto text-orange-700">
            <QrCode className="h-5 w-5" />
            <span className="text-sm sm:text-base font-bold">
              Quét Mã VietQR Chuyển Khoản Nhanh
            </span>
          </div>
          {isPaid && (
            <button
              type="button"
              onClick={() => setShowQrWhenPaid(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <EyeOff className="h-3.5 w-3.5" />
              Ẩn
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="group relative cursor-pointer rounded-2xl border-2 border-orange-300 bg-white p-3 shadow-md transition-all hover:border-orange-500 hover:shadow-lg"
          aria-label="Phóng to mã QR"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt="QR Code chuyển khoản học phí"
            className="h-60 w-60 sm:h-64 sm:w-64 object-contain"
            onError={() => setImageFailed(true)}
          />
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-900/0 transition-colors group-hover:bg-slate-900/10">
            <span className="rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              Bấm để phóng to
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            onClick={handleDownload}
          >
            <Download className="h-3.5 w-3.5" />
            Tải ảnh mã QR về máy
          </Button>
        </div>

        <p className="text-xs font-medium text-slate-600 text-center max-w-xs">
          Mở ứng dụng Ngân hàng quét mã để tự động điền đúng số tiền & nội dung
        </p>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Xem mã QR phóng to"
        >
          <div
            className="relative flex max-h-[90vh] max-w-[92vw] flex-col items-center gap-4 rounded-2xl bg-white p-6 shadow-2xl border-2 border-orange-300"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-base font-bold text-orange-700">
              QR Code Chuyển Khoản Học Phí
            </h3>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt="QR Code chuyển khoản học phí - phóng to"
              className="max-h-[68vh] max-w-full object-contain rounded-lg"
              onError={() => setImageFailed(true)}
            />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                size="sm"
                className="gap-1.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold cursor-pointer"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4" />
                Tải ảnh về máy
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => setShowModal(false)}
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ResultCard({ result, index }: ResultCardProps) {
  const paid = isPaidStatus(result.trangThai);
  const unpaid = isUnpaidStatus(result.trangThai);
  const { formatted: formattedAmount, hasCurrency } = formatCurrency(result.soTien);

  return (
    <Card className="border-2 border-blue-100 shadow-xl overflow-hidden rounded-2xl py-0 gap-0">
      {/* Header nổi bật tông Xanh Dương */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-5 py-4 flex items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
          {index > 0 ? `Kết quả ${index + 1}` : "Thông Tin Học Phí"}
        </h2>

        {result.trangThai && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs sm:text-sm font-bold shadow-sm shrink-0 ${
              paid
                ? "bg-emerald-500 text-white ring-2 ring-white/80"
                : unpaid
                ? "bg-red-500 text-white ring-2 ring-white/80"
                : "bg-amber-500 text-white ring-2 ring-white/80"
            }`}
          >
            {paid ? (
              <CircleCheckBig className="h-4 w-4 shrink-0" />
            ) : (
              <Clock className="h-4 w-4 shrink-0" />
            )}
            <span>{result.trangThai}</span>
          </span>
        )}
      </div>

      <CardContent className="flex flex-col gap-4 p-5 bg-white">
        {/* Thông tin học sinh: Mỗi mục 1 màu sắc riêng dễ nhận diện */}
        <div className="flex flex-col gap-3">
          {result.hoTen && (
            <div className="flex items-center gap-3.5 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
                <User className="h-5 w-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Họ và tên học sinh
                </span>
                <span className="text-base sm:text-lg font-bold text-slate-900 break-words">
                  {result.hoTen}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {result.lop && (
              <div className="flex items-center gap-3 rounded-xl border border-purple-100 bg-purple-50/70 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-600 text-white shadow-xs">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wide text-purple-700">
                    Lớp
                  </span>
                  <span className="text-base font-bold text-slate-900 break-words">
                    {result.lop}
                  </span>
                </div>
              </div>
            )}

            {result.soBuoi && (
              <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white shadow-xs">
                  <Calendar className="h-5 w-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Số buổi học
                  </span>
                  <span className="text-base font-bold text-slate-900 break-words">
                    {result.soBuoi} {/^\d+$/.test(result.soBuoi.trim()) ? "buổi" : ""}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* KHUNG SỐ TIỀN CAM ĐỎ NỔI BẬT NHẤT */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-orange-400 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100/70 p-4 shadow-sm">
          <div className="flex flex-col">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-800">
              Tổng số tiền học phí
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5 flex-wrap">
              <span className="text-2xl sm:text-3xl font-extrabold text-orange-600 tracking-tight">
                {formattedAmount}
              </span>
              {hasCurrency && (
                <span className="text-base sm:text-lg font-extrabold text-orange-700">
                  VNĐ
                </span>
              )}
            </div>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-md">
            <Banknote className="h-6 w-6" />
          </div>
        </div>

        {/* Nội dung chuyển khoản + Nút Sao chép Cam Đỏ */}
        <CopyableTransferBox value={result.ndck} />

        {/* Ghi chú */}
        {result.ghiChu && (
          <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 px-3.5 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div className="text-sm">
              <span className="font-semibold text-indigo-700 mr-1.5">Ghi chú:</span>
              <span className="font-bold text-slate-800">{result.ghiChu}</span>
            </div>
          </div>
        )}

        {/* Mã QR Chuyển Khoản */}
        {result.qrCode && (
          <div className="pt-1">
            <QrCodeViewer src={result.qrCode} isPaid={paid} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
