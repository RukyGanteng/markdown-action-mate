import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Clock, Layers, MapPin, Mountain, Ruler, ScanLine, Star } from "lucide-react";

import { StatusSurveyorBadge } from "@/components/ukurlahan/status";
import { Button } from "@/components/ui/button";
import { LAYANAN, formatRupiah, type LayananId } from "@/lib/ukurlahan/data";
import { useStore } from "@/lib/ukurlahan/store";

const DESKRIPSI =
  "Katalog layanan UkurLahan: ukur ulang batas & patok, pemetaan topografi, pemecahan bidang, dan verifikasi luas — lengkap dengan estimasi biaya, durasi, dan tim surveyor.";

export const Route = createFileRoute("/layanan")({
  head: () => ({
    meta: [
      { title: "Layanan & Tim Surveyor — UkurLahan" },
      { name: "description", content: DESKRIPSI },
      { property: "og:title", content: "Layanan & Tim Surveyor — UkurLahan" },
      { property: "og:description", content: DESKRIPSI },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LayananPage,
});

const IKON: Record<LayananId, typeof Ruler> = {
  batas: Ruler,
  topografi: Mountain,
  pemecahan: Layers,
  verifikasi: ScanLine,
};

function inisial(nama: string): string {
  return nama
    .replace(/,.*$/, "")
    .split(" ")
    .slice(0, 2)
    .map((k) => k.charAt(0))
    .join("")
    .toUpperCase();
}

function LayananPage() {
  const { surveyor } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <p className="text-sm font-bold tracking-wide text-gold-ink uppercase">Katalog layanan</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Layanan pengukuran & pemetaan
        </h1>
        <p className="mt-3 text-muted-foreground">
          Biaya dihitung dari biaya dasar layanan ditambah tarif per meter persegi lahan Anda.
        </p>
      </header>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {LAYANAN.map((l) => {
          const Icon = IKON[l.id];
          return (
            <article key={l.id} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold">{l.nama}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{l.deskripsi}</p>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-primary-soft p-3">
                  <dt className="text-xs font-medium text-accent-foreground/75">Estimasi biaya</dt>
                  <dd className="tabular mt-0.5 text-sm font-bold text-primary-deep">
                    {formatRupiah(l.biayaDasar)}
                    <span className="block text-xs font-semibold">
                      + {formatRupiah(l.tarifPerM2)}/m²
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl bg-gold-soft p-3">
                  <dt className="text-xs font-medium text-gold-ink/80">Durasi kerja</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-gold-ink">
                    <Clock className="size-4" />
                    {l.durasi}
                  </dd>
                </div>
              </dl>

              <ul className="mt-5 space-y-2 text-sm">
                {l.cakupan.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={3} />
                    {c}
                  </li>
                ))}
              </ul>

              <Button asChild variant="outline" className="mt-6 self-start">
                <Link to="/klien" search={{ layanan: l.id }}>
                  Ajukan Layanan Ini
                </Link>
              </Button>
            </article>
          );
        })}
      </div>

      <section className="mt-16">
        <p className="text-sm font-bold tracking-wide text-gold-ink uppercase">Tim lapangan</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Surveyor bersertifikat di wilayah Anda
        </h2>

        {surveyor.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            Belum ada surveyor terdaftar.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {surveyor.map((s) => (
              <article key={s.id} className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft">
                <div className="flex items-center gap-4">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg font-extrabold text-primary">
                    {inisial(s.nama)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold">{s.nama}</h3>
                    <p className="tabular truncate text-xs text-muted-foreground">{s.lisensi}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <StatusSurveyorBadge status={s.status} />
                  <span className="tabular inline-flex items-center gap-1 text-sm font-semibold">
                    <Star className="size-4 fill-gold text-gold" />
                    {s.rating.toFixed(1).replace(".", ",")}
                  </span>
                </div>

                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <dt className="sr-only">Wilayah tugas</dt>
                      <dd>Wilayah tugas {s.wilayah}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <dt className="sr-only">Sertifikasi</dt>
                      <dd>{s.sertifikasi}</dd>
                    </div>
                  </div>
                </dl>

                <Button asChild className="mt-6 w-full">
                  <Link to="/klien" search={{ wilayah: s.wilayah }}>
                    Ajukan Pengukuran
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
