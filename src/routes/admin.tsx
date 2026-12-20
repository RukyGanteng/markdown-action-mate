import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ClipboardList,
  LandPlot,
  PencilRuler,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { z } from "zod";

import { RoleGate } from "@/components/ukurlahan/role-gate";
import { StatusSurveyorBadge, TahapBadge } from "@/components/ukurlahan/status";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  LAYANAN,
  TAHAP,
  WILAYAH,
  formatAngka,
  formatRupiah,
  formatRupiahRingkas,
  formatTanggal,
  getLayanan,
  isTahap,
  isWilayah,
  labelBulan,
  type Pengajuan,
  type Surveyor,
  type Wilayah,
} from "@/lib/ukurlahan/data";
import { useStore } from "@/lib/ukurlahan/store";

const DESKRIPSI =
  "Dashboard Admin UkurLahan: pantau permintaan pengukuran, atur tahap progres, tugaskan surveyor, input luas terukur, dan kelola tim lapangan.";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({
    status: z.string().optional(),
    wilayah: z.string().optional(),
    tab: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Dashboard Admin — UkurLahan" },
      { name: "description", content: DESKRIPSI },
      { property: "og:title", content: "Dashboard Admin — UkurLahan" },
      { property: "og:description", content: DESKRIPSI },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <RoleGate need="admin">
      <Dashboard />
    </RoleGate>
  );
}

const chartConfig = {
  jumlah: { label: "Pengukuran", color: "var(--chart-1)" },
} satisfies ChartConfig;

function Dashboard() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { pengajuan, surveyor, resetData } = useStore();
  const [hasilUntuk, setHasilUntuk] = useState<Pengajuan | null>(null);

  const tab = search.tab === "surveyor" ? "surveyor" : "pengajuan";
  const fStatus = isTahap(search.status) ? search.status : "semua";
  const fWilayah = isWilayah(search.wilayah) ? search.wilayah : "semua";

  const kpi = useMemo(() => {
    const aktif = pengajuan.filter(
      (p) => p.tahap === "Jadwal Survei" || p.tahap === "Pengukuran Lapangan",
    ).length;
    const luas = pengajuan.reduce((a, p) => a + (p.luasTerukur ?? 0), 0);
    const pendapatan = pengajuan.reduce((a, p) => a + p.biaya, 0);
    return { total: pengajuan.length, aktif, luas, pendapatan };
  }, [pengajuan]);

  const perBulan = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of pengajuan) {
      const ym = p.tanggalPengajuan.slice(0, 7);
      map.set(ym, (map.get(ym) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ym, jumlah]) => ({ label: labelBulan(ym), jumlah }));
  }, [pengajuan]);

  const perLayanan = useMemo(
    () =>
      LAYANAN.map((l) => {
        const milik = pengajuan.filter((p) => p.layananId === l.id);
        return {
          id: l.id,
          nama: l.nama,
          jumlah: milik.length,
          nilai: milik.reduce((a, p) => a + p.biaya, 0),
        };
      }),
    [pengajuan],
  );
  const maxLayanan = Math.max(1, ...perLayanan.map((l) => l.jumlah));

  const tersaring = pengajuan.filter(
    (p) =>
      (fStatus === "semua" || p.tahap === fStatus) &&
      (fWilayah === "semua" || p.wilayah === fWilayah),
  );

  const KPI = [
    { label: "Total Permintaan", nilai: formatAngka(kpi.total), icon: ClipboardList, sub: "semua pengajuan" },
    { label: "Survei Aktif", nilai: formatAngka(kpi.aktif), icon: Activity, sub: "terjadwal & di lapangan" },
    { label: "Total Luas Terukur (m²)", nilai: formatAngka(kpi.luas), icon: LandPlot, sub: "hasil ukur lapangan" },
    { label: "Estimasi Pendapatan", nilai: formatRupiahRingkas(kpi.pendapatan), icon: Wallet, sub: formatRupiah(kpi.pendapatan) },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-wide text-gold-ink uppercase">Dashboard Admin</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Koordinator Surveyor</h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetData();
            toast("Data demo dikembalikan ke kondisi awal");
          }}
        >
          <RotateCcw className="size-4" /> Reset data demo
        </Button>
      </header>

      <section aria-label="Ringkasan" className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {KPI.map((k) => (
          <div key={k.label} data-testid={`kpi-${k.label}`} className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-muted-foreground">{k.label}</p>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <k.icon className="size-4.5" />
              </span>
            </div>
            <p className="tabular mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{k.nilai}</p>
            <p className="tabular mt-1 truncate text-xs text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-bold">Pengukuran per bulan</h2>
          <p className="text-sm text-muted-foreground">Jumlah pengajuan berdasarkan tanggal masuk.</p>
          <ChartContainer config={chartConfig} className="mt-5 aspect-auto h-64 w-full">
            <BarChart data={perBulan} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="jumlah" fill="var(--color-jumlah)" radius={[8, 8, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ChartContainer>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-bold">Ringkasan per jenis layanan</h2>
          <p className="text-sm text-muted-foreground">Jumlah pengajuan dan nilai estimasi.</p>
          <ul className="mt-5 space-y-4">
            {perLayanan.map((l) => (
              <li key={l.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-semibold">{l.nama}</span>
                  <span className="tabular shrink-0 font-bold">{l.jumlah}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${(l.jumlah / maxLayanan) * 100}%` }}
                  />
                </div>
                <p className="tabular mt-1 text-xs text-muted-foreground">{formatRupiah(l.nilai)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Tabs
        value={tab}
        onValueChange={(v) =>
          void navigate({
            to: ".",
            search: (prev) => ({ ...prev, tab: v === "surveyor" ? "surveyor" : undefined }),
            replace: true,
          })
        }
        className="mt-10"
      >
        <TabsList>
          <TabsTrigger value="pengajuan">Manajemen Pengajuan</TabsTrigger>
          <TabsTrigger value="surveyor">Kelola Tim Surveyor</TabsTrigger>
        </TabsList>

        <TabsContent value="pengajuan" className="mt-5">
          <div className="rounded-2xl border bg-card shadow-soft">
            <div className="flex flex-wrap items-end gap-3 border-b p-5">
              <div className="space-y-1.5">
                <Label htmlFor="f-status">Status</Label>
                <Select
                  value={fStatus}
                  onValueChange={(v) =>
                    void navigate({
                      to: ".",
                      search: (prev) => ({ ...prev, status: v === "semua" ? undefined : v }),
                      replace: true,
                    })
                  }
                >
                  <SelectTrigger id="f-status" className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semua">Semua status</SelectItem>
                    {TAHAP.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="f-wilayah">Wilayah</Label>
                <Select
                  value={fWilayah}
                  onValueChange={(v) =>
                    void navigate({
                      to: ".",
                      search: (prev) => ({ ...prev, wilayah: v === "semua" ? undefined : v }),
                      replace: true,
                    })
                  }
                >
                  <SelectTrigger id="f-wilayah" className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semua">Semua wilayah</SelectItem>
                    {WILAYAH.map((w) => (
                      <SelectItem key={w} value={w}>
                        {w}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="ml-auto text-sm text-muted-foreground">
                Menampilkan {tersaring.length} dari {pengajuan.length} pengajuan
              </p>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-56">Pengajuan</TableHead>
                  <TableHead className="min-w-44">Lokasi</TableHead>
                  <TableHead className="text-right whitespace-nowrap">Luas Est. / Terukur (m²)</TableHead>
                  <TableHead>Tahap progres</TableHead>
                  <TableHead>Surveyor</TableHead>
                  <TableHead className="text-right">Hasil</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tersaring.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                      Tidak ada pengajuan yang cocok dengan filter.
                    </TableCell>
                  </TableRow>
                )}
                {tersaring.map((p) => (
                  <BarisPengajuan key={p.id} p={p} surveyor={surveyor} onHasil={() => setHasilUntuk(p)} />
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="surveyor" className="mt-5">
          <KelolaSurveyor />
        </TabsContent>
      </Tabs>

      <Dialog open={hasilUntuk !== null} onOpenChange={(o) => !o && setHasilUntuk(null)}>
        <DialogContent>
          {hasilUntuk && (
            <FormHasil key={hasilUntuk.id} p={hasilUntuk} onSelesai={() => setHasilUntuk(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BarisPengajuan({
  p,
  surveyor,
  onHasil,
}: {
  p: Pengajuan;
  surveyor: Surveyor[];
  onHasil: () => void;
}) {
  const { setTahap, assignSurveyor } = useStore();
  return (
    <TableRow data-testid={`baris-${p.id}`}>
      <TableCell>
        <p className="tabular text-xs font-semibold text-muted-foreground">
          {p.id} · {formatTanggal(p.tanggalPengajuan)}
        </p>
        <p className="font-semibold">{p.pemohon}</p>
        <p className="text-xs text-muted-foreground">{getLayanan(p.layananId).nama}</p>
        <p className="tabular text-xs font-medium text-primary">{formatRupiah(p.biaya)}</p>
      </TableCell>
      <TableCell>
        <p className="font-medium">{p.wilayah}</p>
        <p className="text-xs text-muted-foreground">{p.alamat}</p>
      </TableCell>
      <TableCell className="tabular text-right whitespace-nowrap">
        <span className="font-semibold">{formatAngka(p.luasEstimasi)}</span>
        <span className="text-muted-foreground"> / </span>
        {p.luasTerukur === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <span className="font-semibold text-primary">{formatAngka(p.luasTerukur)}</span>
        )}
      </TableCell>
      <TableCell>
        <div className="space-y-1.5">
          <TahapBadge tahap={p.tahap} />
          <Select
            value={p.tahap}
            onValueChange={(v) => {
              if (!isTahap(v)) return;
              setTahap(p.id, v);
              toast.success(`${p.id} → ${v}`);
            }}
          >
            <SelectTrigger size="sm" className="w-44" aria-label={`Ubah tahap ${p.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TAHAP.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </TableCell>
      <TableCell>
        <Select
          value={p.surveyorId ?? "none"}
          onValueChange={(v) => {
            assignSurveyor(p.id, v === "none" ? null : v);
            toast.success(v === "none" ? `Surveyor ${p.id} dilepas` : `Surveyor ditugaskan ke ${p.id}`);
          }}
        >
          <SelectTrigger size="sm" className="w-48" aria-label={`Tugaskan surveyor ${p.id}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Belum ditugaskan</SelectItem>
            {surveyor.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.nama} ({s.wilayah})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="text-right">
        <Button variant="outline" size="sm" onClick={onHasil} aria-label={`Input hasil ${p.id}`}>
          <PencilRuler className="size-4" /> Input Hasil
        </Button>
      </TableCell>
    </TableRow>
  );
}

function FormHasil({ p, onSelesai }: { p: Pengajuan; onSelesai: () => void }) {
  const { inputHasil } = useStore();
  const [luas, setLuas] = useState(p.luasTerukur === null ? "" : String(p.luasTerukur));
  const [catatan, setCatatan] = useState(p.catatanSelisih);
  const [selesai, setSelesai] = useState(true);
  const [galat, setGalat] = useState("");

  const n = Number(luas);
  const valid = luas !== "" && Number.isFinite(n) && n > 0;
  const selisih = valid ? n - p.luasEstimasi : null;

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return setGalat("Isi luas terukur dalam m² (lebih dari 0).");
    inputHasil(p.id, n, catatan.trim(), selesai);
    toast.success(`Hasil ukur ${p.id} disimpan`);
    onSelesai();
  };

  return (
    <form onSubmit={simpan} noValidate>
      <DialogHeader>
        <DialogTitle>Input hasil pengukuran</DialogTitle>
        <DialogDescription>
          {p.id} · {p.pemohon} · Luas estimasi {formatAngka(p.luasEstimasi)} m²
        </DialogDescription>
      </DialogHeader>

      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="luas-terukur">Luas Terukur (m²)</Label>
          <Input
            id="luas-terukur"
            type="number"
            inputMode="decimal"
            min={1}
            value={luas}
            onChange={(e) => setLuas(e.target.value)}
          />
          {selisih !== null && (
            <p className="tabular text-xs font-semibold text-gold-ink">
              Selisih terhadap estimasi: {selisih > 0 ? "+" : ""}
              {formatAngka(selisih)} m²
            </p>
          )}
          {galat && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {galat}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="catatan-selisih">Catatan selisih batas lapangan</Label>
          <Textarea
            id="catatan-selisih"
            rows={3}
            placeholder="Contoh: batas utara bergeser 0,3 m mengikuti saluran air."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="tandai-selesai" checked={selesai} onCheckedChange={(c) => setSelesai(c === true)} />
          <Label htmlFor="tandai-selesai" className="font-normal">
            Tandai tahap sebagai Peta Selesai
          </Label>
        </div>
      </div>

      <DialogFooter className="mt-6">
        <Button type="button" variant="outline" onClick={onSelesai}>
          Batal
        </Button>
        <Button type="submit">Simpan Hasil</Button>
      </DialogFooter>
    </form>
  );
}

function KelolaSurveyor() {
  const { surveyor, pengajuan, addSurveyor, toggleStatusSurveyor, deleteSurveyor } = useStore();
  const [buka, setBuka] = useState(false);
  const [hapus, setHapus] = useState<Surveyor | null>(null);
  const [nama, setNama] = useState("");
  const [lisensi, setLisensi] = useState("");
  const [wilayah, setWilayah] = useState<Wilayah>("Makassar");
  const [sertifikasi, setSertifikasi] = useState("");
  const [rating, setRating] = useState("4.5");
  const [galat, setGalat] = useState("");

  const tambah = (e: FormEvent) => {
    e.preventDefault();
    const r = Number(rating);
    if (nama.trim().length < 3) return setGalat("Isi nama surveyor.");
    if (lisensi.trim().length < 3) return setGalat("Isi kode lisensi.");
    if (sertifikasi.trim().length < 3) return setGalat("Isi sertifikasi.");
    if (!Number.isFinite(r) || r < 1 || r > 5) return setGalat("Rating harus antara 1 dan 5.");
    addSurveyor({
      nama: nama.trim(),
      lisensi: lisensi.trim(),
      wilayah,
      sertifikasi: sertifikasi.trim(),
      rating: Math.round(r * 10) / 10,
    });
    toast.success(`${nama.trim()} ditambahkan ke tim`);
    setNama("");
    setLisensi("");
    setSertifikasi("");
    setRating("4.5");
    setGalat("");
    setBuka(false);
  };

  return (
    <div className="rounded-2xl border bg-card shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
        <div>
          <h2 className="text-lg font-bold">Tim surveyor lapangan</h2>
          <p className="text-sm text-muted-foreground">{surveyor.length} surveyor terdaftar</p>
        </div>
        <Button onClick={() => setBuka(true)}>
          <Plus className="size-4" /> Tambah Surveyor
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-52">Surveyor</TableHead>
            <TableHead>Wilayah</TableHead>
            <TableHead className="min-w-48">Sertifikasi</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Tugas</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {surveyor.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                Belum ada surveyor. Tambahkan surveyor pertama Anda.
              </TableCell>
            </TableRow>
          )}
          {surveyor.map((s) => (
            <TableRow key={s.id} data-testid={`surveyor-${s.nama}`}>
              <TableCell>
                <p className="font-semibold">{s.nama}</p>
                <p className="tabular text-xs text-muted-foreground">{s.lisensi}</p>
              </TableCell>
              <TableCell>{s.wilayah}</TableCell>
              <TableCell>{s.sertifikasi}</TableCell>
              <TableCell>
                <span className="tabular inline-flex items-center gap-1 font-semibold">
                  <Star className="size-4 fill-gold text-gold" />
                  {s.rating.toFixed(1).replace(".", ",")}
                </span>
              </TableCell>
              <TableCell className="tabular">
                {pengajuan.filter((p) => p.surveyorId === s.id && p.tahap !== "Peta Selesai").length} aktif
              </TableCell>
              <TableCell>
                <StatusSurveyorBadge status={s.status} />
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleStatusSurveyor(s.id)}
                    aria-label={`Ubah status ${s.nama}`}
                  >
                    Jadikan {s.status === "Tersedia" ? "Bertugas" : "Tersedia"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8 text-destructive hover:text-destructive"
                    onClick={() => setHapus(s)}
                    aria-label={`Hapus ${s.nama}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={buka} onOpenChange={setBuka}>
        <DialogContent>
          <form onSubmit={tambah} noValidate>
            <DialogHeader>
              <DialogTitle>Tambah surveyor baru</DialogTitle>
              <DialogDescription>Surveyor baru otomatis berstatus Tersedia.</DialogDescription>
            </DialogHeader>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="s-nama">Nama lengkap</Label>
                <Input id="s-nama" value={nama} onChange={(e) => setNama(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-lisensi">Kode lisensi</Label>
                <Input id="s-lisensi" value={lisensi} onChange={(e) => setLisensi(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-wilayah">Wilayah tugas</Label>
                <Select value={wilayah} onValueChange={(v) => isWilayah(v) && setWilayah(v)}>
                  <SelectTrigger id="s-wilayah" className="w-full">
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
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-sertifikasi">Sertifikasi</Label>
                <Input id="s-sertifikasi" value={sertifikasi} onChange={(e) => setSertifikasi(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-rating">Rating (1–5)</Label>
                <Input
                  id="s-rating"
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </div>
              {galat && (
                <p role="alert" className="text-sm font-medium text-destructive sm:col-span-2">
                  {galat}
                </p>
              )}
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setBuka(false)}>
                Batal
              </Button>
              <Button type="submit">Simpan Surveyor</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={hapus !== null} onOpenChange={(o) => !o && setHapus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {hapus?.nama}?</AlertDialogTitle>
            <AlertDialogDescription>
              Surveyor akan dihapus dari tim dan dilepas dari pengajuan yang sedang ditanganinya.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!hapus) return;
                deleteSurveyor(hapus.id);
                toast.success(`${hapus.nama} dihapus dari tim`);
                setHapus(null);
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
