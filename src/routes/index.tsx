import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  FileCheck2,
  MapPinned,
  Ruler,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/ukurlahan/store";
import { cn } from "@/lib/utils";

const DESKRIPSI =
  "UkurLahan membantu pemilik lahan dan developer memesan pengukuran tanah, patok batas, dan pemetaan topografi akurat di Makassar, Gowa, Maros, dan Takalar.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UkurLahan — Pengukuran Tanah, Patok Batas & Pemetaan Topografi" },
      { name: "description", content: DESKRIPSI },
      { property: "og:title", content: "UkurLahan — Pengukuran & Pemetaan Lahan Akurat" },
      { property: "og:description", content: DESKRIPSI },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ALUR = [
  {
    icon: FileCheck2,
    judul: "Verifikasi Berkas",
    isi: "Tim memeriksa alas hak, identitas pemohon, dan kelengkapan dokumen lahan.",
  },
  {
    icon: CalendarCheck,
    judul: "Jadwal Survei",
    isi: "Surveyor ditugaskan dan tanggal kunjungan lapangan dikonfirmasi bersama Anda.",
  },
  {
    icon: Ruler,
    judul: "Pengukuran Lapangan",
    isi: "Pengukuran dengan GNSS RTK dan total station, termasuk pemasangan patok batas.",
  },
  {
    icon: MapPinned,
    judul: "Peta Selesai",
    isi: "Peta, luas terukur, dan catatan selisih batas diserahkan lewat portal.",
  },
];

const STATISTIK = [
  { nilai: "1.240+", label: "Bidang lahan terukur" },
  { nilai: "±2 cm", label: "Akurasi GNSS RTK" },
  { nilai: "4", label: "Wilayah layanan" },
  { nilai: "98%", label: "Survei tepat jadwal" },
];

function ContourBackdrop() {
  const rings = [60, 110, 165, 225, 290, 360, 435, 515];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full text-primary-foreground"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.13">
        {rings.map((r, i) => (
          <ellipse
            key={r}
            cx={860 - i * 14}
            cy={300 + i * 9}
            rx={r * 1.25}
            ry={r * 0.78}
            transform={`rotate(${-18 + i * 2} 860 300)`}
          />
        ))}
        {rings.slice(0, 5).map((r, i) => (
          <ellipse
            key={`b-${r}`}
            cx={140 + i * 10}
            cy={640 - i * 6}
            rx={r * 1.1}
            ry={r * 0.7}
            transform={`rotate(${12 - i * 3} 140 640)`}
          />
        ))}
      </g>
    </svg>
  );
}

function LoginCard() {
  const { setRole } = useStore();
  const navigate = useNavigate();
  const [peran, setPeran] = useState<"client" | "admin">("client");
  const [email, setEmail] = useState("client@ukurlahan.id");
  const [sandi, setSandi] = useState("demo1234");
  const [galat, setGalat] = useState("");

  const gantiPeran = (r: "client" | "admin") => {
    setPeran(r);
    setEmail(r === "client" ? "client@ukurlahan.id" : "admin@ukurlahan.id");
  };

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setGalat("Masukkan alamat email yang valid.");
    if (sandi.length < 4) return setGalat("Kata sandi minimal 4 karakter.");
    setGalat("");
    setRole(peran);
    toast.success(`Berhasil masuk sebagai ${peran === "client" ? "Client" : "Admin"}`);
    void navigate({ to: peran === "client" ? "/klien" : "/admin" });
  };

  return (
    <form
      onSubmit={kirim}
      className="rounded-2xl bg-card p-6 text-card-foreground shadow-lift sm:p-7"
      aria-label="Form masuk"
    >
      <h2 className="text-lg font-bold">Masuk ke akun demo</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Simulasi — email dan kata sandi apa pun diterima.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Pilih role">
        {(["client", "admin"] as const).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={peran === r}
            onClick={() => gantiPeran(r)}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-semibold transition-colors",
              peran === r ? "bg-card text-primary shadow-soft" : "text-muted-foreground",
            )}
          >
            {r === "client" ? "Client" : "Admin"}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sandi">Kata sandi</Label>
          <Input
            id="sandi"
            type="password"
            autoComplete="current-password"
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
          />
        </div>
        {galat && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {galat}
          </p>
        )}
        <Button type="submit" className="w-full" size="lg">
          Masuk
        </Button>
      </div>
    </form>
  );
}

function Index() {
  const { setRole } = useStore();
  const navigate = useNavigate();

  const masuk = (r: "client" | "admin") => {
    setRole(r);
    toast.success(`Masuk sebagai ${r === "client" ? "Client" : "Admin"}`);
    void navigate({ to: r === "client" ? "/klien" : "/admin" });
  };

  return (
    <>
      <section className="relative overflow-hidden bg-hero text-primary-foreground">
        <ContourBackdrop />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              <span className="size-1.5 rounded-full bg-gold" />
              Makassar · Gowa · Maros · Takalar
            </p>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Ukur lahan Anda dengan akurat, sampai patok terakhir.
            </h1>
            <p className="mt-5 max-w-xl text-base text-primary-foreground/85 sm:text-lg">
              Pengukuran tanah, pemasangan patok batas, dan pemetaan topografi oleh surveyor
              berlisensi. Ajukan dari web, pantau progresnya, dan terima peta jadi.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => masuk("client")}
                className="group flex items-center gap-4 rounded-2xl bg-card p-4 text-left text-card-foreground shadow-lift transition-transform hover:-translate-y-0.5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <UserRound className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold">Masuk sebagai Client</span>
                  <span className="block text-sm text-muted-foreground">Ajukan & pantau pengukuran</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => masuk("admin")}
                className="group flex items-center gap-4 rounded-2xl bg-gold p-4 text-left text-gold-foreground shadow-lift transition-transform hover:-translate-y-0.5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gold-foreground/10">
                  <ShieldCheck className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold">Masuk sebagai Admin</span>
                  <span className="block text-sm opacity-80">Kelola survei & tim lapangan</span>
                </span>
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>

          <LoginCard />
        </div>
      </section>

      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <dl className="relative grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-soft lg:grid-cols-4">
          {STATISTIK.map((s) => (
            <div key={s.label} className="bg-card p-5 sm:p-6">
              <dd className="tabular text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                {s.nilai}
              </dd>
              <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-bold tracking-wide text-gold-ink uppercase">Alur kerja</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Empat tahap dari berkas hingga peta jadi
          </h2>
          <p className="mt-3 text-muted-foreground">
            Setiap pengajuan melewati tahap yang sama dan bisa Anda pantau kapan saja di Portal
            Client.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ALUR.map((a, i) => (
            <li key={a.judul} className="relative rounded-2xl border bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <a.icon className="size-5" />
                </span>
                <span className="tabular text-3xl font-extrabold text-border">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold">{a.judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.isi}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary-soft p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-xl font-bold text-primary-deep">Lihat layanan dan tim surveyor kami</h3>
            <p className="mt-1 text-sm text-accent-foreground/80">
              Empat jenis layanan dengan estimasi biaya dan durasi yang jelas.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/layanan">
              Lihat Layanan <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
