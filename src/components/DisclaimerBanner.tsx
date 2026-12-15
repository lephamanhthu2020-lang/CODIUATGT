import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { DISCLAIMER_TEXT } from '../data/legalData';

export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      role="note"
      aria-label="Lưu ý quan trọng về phạm vi giáo dục mô phỏng"
      className={`rounded-xl border border-[#235A79]/25 bg-[#235A79]/[0.06] text-[#172621] ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="w-6 h-6 text-[#235A79] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#235A79]">
            Lưu ý phạm vi giáo dục & mô phỏng
          </p>
          <p className="text-base leading-relaxed text-[#1E332C]">
            {DISCLAIMER_TEXT}
          </p>
        </div>
      </div>
    </aside>
  );
}
