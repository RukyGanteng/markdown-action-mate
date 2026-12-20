import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Calculator, CalendarDays, MapPin, UserRound } from "lucide-react";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { RoleGate } from "@/components/ukurlahan/role-gate";
import { ProgressStepper, TahapBadge } from "@/components/ukurlahan/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  DEMO_CLIENT,
  LAYANAN,
  WILAYAH,
  formatAngka,
  formatRupiah,
  formatTanggal,
  getLayanan,
  hitungEstimasiBiaya,
  isLayananId,
  isWilayah,
  type LayananId,
  type Pengajuan,
  type Wilayah,
} from "@/lib/ukurlahan/data";
import { useStore } from "@/lib/ukurlahan/store";
import { cn } from "@/lib/utils";

const DESKRIPSI =
  "Portal Client UkurLahan: ajukan pengukuran lahan baru, lihat estimasi biaya otomatis, dan pantau progres survei hingga peta selesai.";

export const Route = createFileRoute("/klien")({
  validateSearch: z.object({
    layanan: z.string().optional(),
    wilayah: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Portal Client — UkurLahan" },
      { name: "description", content: DESKRIPSI },
      { property: "og:title", content: "Portal Client — UkurLahan" },
      { property: "og:description", content: DESKRIPSI },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KlienPage,
});

function KlienPage() {
  return (
    <RoleGate need="client">
      <Portal />
    </RoleGate>
  );
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function Portal() {
  const search = Route.useSearch();
  const { pengajuan, surveyor, addPengajuan } = useStore();

  const [pemohon, setPemohon] = useState(DEMO_CLIENT);
  const [layananId, setLayananId] = useState<LayananId>(
    isLayananId(search.layanan) ? search.layanan : "batas",
  );
  const [alamat, setAlamat] = useState("");
  const [wilayah, setWilayah] = useState<Wilayah>(
    isWilayah(search.wilayah) ? search.wilayah : "Makassar",
  );
  const [alasHak, setAlasHak] = useState("");
  const [luas, setLuas] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [catatan, setCatatan] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const layanan = getLayanan(layananId);
  const luasAngka = Number(luas);
  const luasValid = Number.isFinite(luasAngka) && luasAngka > 0;
  const estimasi = hitungEstimasiBiaya(layananId, luasValid ? luasAngka : 0);
  const milikSaya = pengajuan.filter((p) => p.milikDemo);

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (pemohon.trim().length < 3) err["pemohon"] = "Isi nama pemohon atau instansi.";
    if (alamat.trim().length < 8) err["alamat"] = "Isi lokasi/alamat lengkap lahan.";
    if (alasHak.trim().length < 3) err["alasHak"] = "Isi nomor alas hak atau sertifikat.";
    if (!luasValid) err["luas"] = "Isi estimasi luas dalam m² (lebih dari 0).";
    if (!tanggal) err["tanggal"] = "Pilih tanggal survei yang diinginkan.";
    setErrors(err);
    if (Object.keys(err).length > 0) {
      toast.error("Lengkapi data pengajuan terlebih dahulu.");
      return;
    }
    const baru = addPengajuan({
      pemohon: pemohon.trim(),
      layananId,
      alamat: alamat.trim(),
      wilayah,
      alasHak: alasHak.trim(),
      luasEstimasi: luasAngka,
      tanggalSurvei: tanggal,
      catatanAkses: catatan.trim(),
    });
    toast.success(`Pengajuan ${baru.id} terkirim`, {
      description: "Tim admin akan memverifikasi berkas Anda.",
    });
    setAlamat("");
    setAlasHak("");
    setLuas("");
    setTanggal("");
    setCatatan("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-wide text-gold-ink uppercase">Portal Client</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Ajukan pengukuran lahan</h1>
        </div>
        <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-medium">
          <UserRound className="size-4 text-primary" /> {DEMO_CLIENT}
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <form
          onSubmit={kirim}
          noValidate
          aria-label="Form pengajuan pengukuran"
          className="grid gap-5 rounded-2xl border bg-card p-6 shadow-soft sm:grid-cols-2 sm:p-7"
        >
          <Field id="pemohon" label="Nama pemohon / instansi" error={errors["pemohon"]} className="sm:col-span-2">
            <Input id="pemohon" value={pemohon} onChange={(e) => setPemohon(e.target.value)} />
          </Field>

          <Field id="layanan" label="Jenis layanan" error={undefined}>
            <Select value={layananId} onValueChange={(v) => isLayananId(v) && setLayananId(v)}>
              <SelectTrigger id="layanan" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LAYANAN.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.nama}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="wilayah" label="Wilayah" error={undefined}>
            <Select value={wilayah} onValueChange={(v) => isWilayah(v) && setWilayah(v)}>
              <SelectTrigger id="wilayah" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WILAYAH.map((w) => (
                  <SelectItem key={w} value={w}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="alamat" label="Lokasi / alamat lengkap" error={errors["alamat"]} className="sm:col-span-2">
            <Input
              id="alamat"
              placeholder="Contoh: Jl. Perintis Kemerdekaan KM 12, Kec. Tamalanrea"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
            />
          </Field>

          <Field id="alasHak" label="Nomor alas hak / sertifikat" error={errors["alasHak"]}>
            <Input
              id="alasHak"
              placeholder="Contoh: SHM No. 01234/Tamalanrea"
              value={alasHak}
              onChange={(e) => setAlasHak(e.target.value)}
            />
          </Field>

          <Field id="luas" label="Estimasi luas (m²)" error={errors["luas"]}>
            <Input
              id="luas"
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="Contoh: 500"
              value={luas}
              onChange={(e) => setLuas(e.target.value)}
            />
          </Field>

          <Field id="tanggal" label="Tanggal survei diinginkan" error={errors["tanggal"]}>
            <Input id="tanggal" type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          </Field>

          <Field id="catatan" label="Catatan akses lokasi (opsional)" error={undefined} className="sm:col-span-2">
            <Textarea
              id="catatan"
              rows={3}
              placeholder="Patokan lokasi, kondisi jalan masuk, kontak penjaga lahan, dll."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </Field>

          <div className="sm:col-span-2">
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              Kirim Pengajuan <ArrowRight className="size-4" />
            </Button>
          </div>
        </form>

        <aside
          aria-label="Estimasi biaya"
          className="rounded-2xl bg-hero p-6 text-primary-foreground shadow-lift lg:sticky lg:top-28"
        >
          <p className="flex items-center gap-2 text-sm font-semibold text-primary-foreground/85">
            <Calculator className="size-4" /> Estimasi biaya otomatis
          </p>
          <p data-testid="estimasi-biaya" className="tabular mt-3 text-4xl font-extrabold tracking-tight">
            {formatRupiah(estimasi)}
          </p>
          <p className="mt-1 text-sm text-primary-foreground/80">{layanan.nama}</p>

          <dl className="mt-5 space-y-2.5 border-t border-primary-foreground/20 pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-primary-foreground/80">Biaya dasar</dt>
              <dd className="tabular font-semibold">{formatRupiah(layanan.biayaDasar)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-primary-foreground/80">
                {formatAngka(luasValid ? luasAngka : 0)} m² × {formatRupiah(layanan.tarifPerM2)}
              </dt>
              <dd className="tabular font-semibold">
                {formatRupiah(layanan.tarifPerM2 * (luasValid ? luasAngka : 0))}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-primary-foreground/80">Durasi kerja</dt>
              <dd className="font-semibold">{layanan.durasi}</dd>
            </div>
          </dl>
          <p className="mt-5 text-xs text-primary-foreground/70">
            Angka ini perkiraan. Biaya akhir dikonfirmasi setelah verifikasi berkas.
          </p>
        </aside>
      </div>

      <section className="mt-14" aria-labelledby="judul-pengajuan-saya">
        <div className="flex items-end justify-between gap-3">
          <h2 id="judul-pengajuan-saya" className="text-2xl font-extrabold tracking-tight">
            Pengajuan Saya
          </h2>
          <p className="text-sm text-muted-foreground">{milikSaya.length} pengajuan</p>
        </div>

        {milikSaya.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            Belum ada pengajuan. Isi form di atas untuk memulai.
          </p>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {milikSaya.map((p) => (
              <KartuPengajuan
                key={p.id}
                p={p}
                namaSurveyor={surveyor.find((s) => s.id === p.surveyorId)?.nama ?? null}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function KartuPengajuan({ p, namaSurveyor }: { p: Pengajuan; namaSurveyor: string | null }) {
  const selisih = p.luasTerukur === null ? null : p.luasTerukur - p.luasEstimasi;
  return (
    <article data-testid={`pengajuan-${p.id}`} className="rounded-2xl border bg-card p-6 shadow-soft">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="tabular text-xs font-semibold text-muted-foreground">{p.id}</p>
          <h3 className="mt-0.5 truncate text-lg font-bold">{getLayanan(p.layananId).nama}</h3>
        </div>
        <TahapBadge tahap={p.tahap} />
      </div>

      <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0" />
        <span>
          {p.alamat}, {p.wilayah}
        </span>
      </p>

      <div className="mt-6">
        <ProgressStepper tahap={p.tahap} />
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-3">
          <dt className="text-xs font-medium text-muted-foreground">Luas Estimasi (m²)</dt>
          <dd className="tabular mt-0.5 text-xl font-extrabold">{formatAngka(p.luasEstimasi)}</dd>
        </div>
        <div className={cn("rounded-xl p-3", p.luasTerukur === null ? "bg-muted" : "bg-primary-soft")}>
          <dt className="text-xs font-medium text-muted-foreground">Luas Terukur (m²)</dt>
          <dd className="tabular mt-0.5 text-xl font-extrabold">
            {p.luasTerukur === null ? (
              <span className="text-base font-semibold text-muted-foreground">Belum diukur</span>
            ) : (
              <span className="text-primary-deep">{formatAngka(p.luasTerukur)}</span>
            )}
          </dd>
          {selisih !== null && (
            <p className="tabular mt-0.5 text-xs font-semibold text-gold-ink">
              Selisih {selisih > 0 ? "+" : ""}
              {formatAngka(selisih)} m²
            </p>
          )}
        </div>
      </dl>

      {p.catatanSelisih && (
        <p className="mt-3 rounded-xl border border-dashed p-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Catatan lapangan: </span>
          {p.catatanSelisih}
        </p>
      )}

      <dl className="mt-5 grid gap-x-6 gap-y-3 border-t pt-5 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted-foreground">Surveyor</dt>
          <dd className="mt-0.5 font-semibold">{namaSurveyor ?? "Belum ditugaskan"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Tanggal survei</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-semibold">
            <CalendarDays className="size-4 text-muted-foreground" />
            {formatTanggal(p.tanggalSurvei)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Estimasi biaya</dt>
          <dd className="tabular mt-0.5 font-semibold">{formatRupiah(p.biaya)}</dd>
        </div>
      </dl>
    </article>
  );
}
