"use client";

import { useEffect, useState } from "react";
import type { WorkingHourItem } from "@/types/content";
import { getIstanbulStoreStatus, type StoreStatus } from "@/lib/store-hours";

interface StoreStatusBadgeProps {
  workingHours: WorkingHourItem[];
  className?: string;
}

export function StoreStatusBadge({ workingHours, className = "" }: StoreStatusBadgeProps) {
  const [status, setStatus] = useState<StoreStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getIstanbulStoreStatus(workingHours));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [workingHours]);

  if (!status) {
    return (
      <div
        className={`inline-flex items-center gap-2.5 rounded-[4px] border border-[#DCDAD3] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs text-[#6E7175] ${className}`}
      >
        <span className="h-2 w-2 rounded-full bg-[#DCDAD3]" aria-hidden="true" />
        <span>Çalışma saati hesaplanıyor</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-[4px] border border-[#DCDAD3] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs tabular-nums text-[#161719] ${className}`}
    >
      <span
        className={`h-2 w-2 rounded-full shrink-0 ${
          status.isOpen ? "bg-[#16A34A]" : "bg-[#B84714]"
        }`}
        aria-hidden="true"
      />
      <span className="font-medium">{status.label}</span>
      <span className="text-[#DCDAD3]" aria-hidden="true">
        ·
      </span>
      <span className="text-[#4F5256]">{status.detail}</span>
    </div>
  );
}
