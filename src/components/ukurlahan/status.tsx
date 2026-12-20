import { Check } from "lucide-react";

import { TAHAP, type StatusSurveyor, type Tahap } from "@/lib/ukurlahan/data";
import { cn } from "@/lib/utils";

const TAHAP_STYLE: Record<Tahap, string> = {
  "Verifikasi Berkas": "bg-muted text-muted-foreground",
  "Jadwal Survei": "bg-gold-soft text-gold-ink",
  "Pengukuran Lapangan": "bg-info-soft text-info",
  "Peta Selesai": "bg-primary-soft text-primary",
};

const pill =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold";

export function TahapBadge({ tahap }: { tahap: Tahap }) {
  return (
    <span className={cn(pill, TAHAP_STYLE[tahap])}>
      <span className="size-1.5 rounded-full bg-current" />
      {tahap}
    </span>
  );
}

export function StatusSurveyorBadge({ status }: { status: StatusSurveyor }) {
  return (
    <span
      className={cn(
        pill,
        status === "Tersedia" ? "bg-primary-soft text-primary" : "bg-gold-soft text-gold-ink",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function ProgressStepper({ tahap }: { tahap: Tahap }) {
  const aktif = TAHAP.indexOf(tahap);
  const selesaiSemua = aktif === TAHAP.length - 1;
  return (
    <ol className="grid grid-cols-4 gap-1" aria-label={`Progres: ${tahap}`}>
      {TAHAP.map((t, i) => {
        const done = i < aktif || selesaiSemua;
        const current = i === aktif && !selesaiSemua;
        return (
          <li key={t} className="relative flex min-w-0 flex-col items-center text-center">
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-3.5 right-1/2 h-0.5 w-full -translate-y-1/2",
                  i <= aktif ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border-2 text-xs font-bold",
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-gold bg-gold-soft text-gold-ink ring-4 ring-gold/20",
                !done && !current && "border-border bg-card text-muted-foreground",
              )}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span
              className={cn(
                "mt-2 text-[11px] leading-tight font-medium sm:text-xs",
                done || current ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {t}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
