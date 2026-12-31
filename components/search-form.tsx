"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Search, Loader2, GraduationCap } from "lucide-react";

export interface StudentResult {
  hoTen: string;
  lop: string;
  soDienThoai: string;
  soBuoi: string;
  soTien: string;
  ndck: string;
  ghiChu: string;
  trangThai: string;
  qrCode: string;
}

interface SearchFormProps {
  onResults: (results: StudentResult[]) => void;
  onError: (error: string) => void;
  onClear: () => void;
}

export function SearchForm({ onResults, onError, onClear }: SearchFormProps) {
  const [hoTen, setHoTen] = useState("");
  const [lop, setLop] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onClear();

    if (!hoTen.trim() || !lop.trim()) {
      onError("Vui lòng nhập đầy đủ thông tin tra cứu.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hoTen: hoTen.trim(),
          lop: lop.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        onError(data.error || "Đã có lỗi xảy ra.");
        return;
      }

      onResults(data.results);
    } catch {
      onError("Không thể kết nối đến máy chủ. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-2 border-blue-100 shadow-lg rounded-2xl overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-r from-blue-50/80 to-orange-50/50 border-b border-blue-100/60">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-slate-900">
              Tra Cứu Học Phí
            </CardTitle>
            <CardDescription className="text-slate-600 font-medium">
              Nhập thông tin để tra cứu học phí của học sinh
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="hoTen" className="text-slate-800 font-semibold">
              Họ và tên học sinh
            </Label>
            <Input
              id="hoTen"
              placeholder="Ví dụ: Nguyễn Văn An"
              value={hoTen}
              onChange={(e) => setHoTen(e.target.value)}
              maxLength={100}
              required
              className="h-11 bg-slate-50/70 border-slate-300 focus-visible:border-blue-600 focus-visible:ring-blue-600/20 text-base"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="lop" className="text-slate-800 font-semibold">
              Tên lớp
            </Label>
            <Input
              id="lop"
              placeholder="Ví dụ: 10T1"
              value={lop}
              onChange={(e) => setLop(e.target.value)}
              maxLength={20}
              required
              className="h-11 bg-slate-50/70 border-slate-300 focus-visible:border-blue-600 focus-visible:ring-blue-600/20 text-base"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full mt-1 h-11 text-base font-bold bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-md transition-all active:scale-[0.99] cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Đang tra cứu...
              </>
            ) : (
              <>
                <Search className="mr-2 h-5 w-5" />
                Tra cứu học phí
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
