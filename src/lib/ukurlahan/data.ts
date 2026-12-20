export const WILAYAH = ["Makassar", "Gowa", "Maros", "Takalar"] as const;
export type Wilayah = (typeof WILAYAH)[number];

export const TAHAP = [
  "Verifikasi Berkas",
  "Jadwal Survei",
  "Pengukuran Lapangan",
  "Peta Selesai",
] as const;
export type Tahap = (typeof TAHAP)[number];

export const LAYANAN_IDS = ["batas", "topografi", "pemecahan", "verifikasi"] as const;
export type LayananId = (typeof LAYANAN_IDS)[number];

export type Role = "guest" | "client" | "admin";
export type StatusSurveyor = "Tersedia" | "Bertugas";

export interface Layanan {
  id: LayananId;
  nama: string;
  deskripsi: string;
  biayaDasar: number;
  tarifPerM2: number;
  durasi: string;
  cakupan: string[];
}

export interface Surveyor {
  id: string;
  nama: string;
  lisensi: string;
  wilayah: Wilayah;
  sertifikasi: string;
  status: StatusSurveyor;
  rating: number;
}

export interface Pengajuan {
  id: string;
  pemohon: string;
  layananId: LayananId;
  alamat: string;
  wilayah: Wilayah;
  alasHak: string;
  luasEstimasi: number;
  luasTerukur: number | null;
  tanggalPengajuan: string;
  tanggalSurvei: string;
  catatanAkses: string;
  catatanSelisih: string;
  tahap: Tahap;
  surveyorId: string | null;
  biaya: number;
  /** true bila pengajuan milik akun Client demo */
  milikDemo: boolean;
}

export const DEMO_CLIENT = "PT Bumi Celebes Properti";

export const LAYANAN: Layanan[] = [
  {
    id: "batas",
    nama: "Ukur Ulang Batas & Patok",
    deskripsi:
      "Pengukuran ulang batas bidang tanah dan pemasangan patok permanen sesuai dokumen alas hak.",
    biayaDasar: 1_500_000,
    tarifPerM2: 1_500,
    durasi: "3–5 hari kerja",
    cakupan: ["Rekonstruksi batas dengan GNSS RTK", "Pemasangan patok beton", "Berita acara batas"],
  },
  {
    id: "topografi",
    nama: "Pemetaan Topografi & Kontur",
    deskripsi:
      "Pemetaan detail permukaan lahan lengkap dengan garis kontur untuk perencanaan dan desain tapak.",
    biayaDasar: 3_500_000,
    tarifPerM2: 2_500,
    durasi: "7–10 hari kerja",
    cakupan: ["Total station & drone fotogrametri", "Kontur interval 0,5 m", "File CAD & PDF"],
  },
  {
    id: "pemecahan",
    nama: "Pemecahan Bidang Lahan",
    deskripsi:
      "Pengukuran dan penggambaran pembagian satu bidang tanah menjadi beberapa kavling baru.",
    biayaDasar: 2_500_000,
    tarifPerM2: 2_000,
    durasi: "10–14 hari kerja",
    cakupan: ["Desain kavling & akses jalan", "Patok tiap kavling", "Gambar ukur pemecahan"],
  },
  {
    id: "verifikasi",
    nama: "Verifikasi Luas & Gambar Situasi",
    deskripsi:
      "Pengecekan luas aktual di lapangan dan pembuatan gambar situasi untuk transaksi atau agunan.",
    biayaDasar: 1_000_000,
    tarifPerM2: 1_000,
    durasi: "2–4 hari kerja",
    cakupan: ["Pengukuran keliling bidang", "Perhitungan luas terukur", "Gambar situasi skala 1:500"],
  },
];

export function isLayananId(v: unknown): v is LayananId {
  return typeof v === "string" && (LAYANAN_IDS as readonly string[]).includes(v);
}
export function isWilayah(v: unknown): v is Wilayah {
  return typeof v === "string" && (WILAYAH as readonly string[]).includes(v);
}
export function isTahap(v: unknown): v is Tahap {
  return typeof v === "string" && (TAHAP as readonly string[]).includes(v);
}

export function getLayanan(id: LayananId): Layanan {
  const l = LAYANAN.find((x) => x.id === id);
  if (!l) throw new Error(`Layanan tidak dikenal: ${id}`);
  return l;
}

/** Estimasi biaya = biaya dasar layanan + tarif per m² × luas lahan. */
export function hitungEstimasiBiaya(layananId: LayananId, luasM2: number): number {
  const l = getLayanan(layananId);
  const luas = Number.isFinite(luasM2) && luasM2 > 0 ? luasM2 : 0;
  return Math.round(l.biayaDasar + l.tarifPerM2 * luas);
}

export function formatAngka(n: number): string {
  const neg = n < 0;
  const s = Math.abs(Math.round(n))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return neg ? `-${s}` : s;
}
export function formatRupiah(n: number): string {
  return `Rp ${formatAngka(n)}`;
}
export function formatRupiahRingkas(n: number): string {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(2).replace(".", ",")} M`;
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  return formatRupiah(n);
}

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.split("-");
  const bulan = BULAN[Number(m) - 1];
  if (!y || !bulan || !d) return iso;
  return `${Number(d)} ${bulan} ${y}`;
}
export function labelBulan(ym: string): string {
  const [y, m] = ym.split("-");
  const bulan = BULAN[Number(m) - 1];
  if (!y || !bulan) return ym;
  return `${bulan} ${y.slice(2)}`;
}

export const SEED_SURVEYOR: Surveyor[] = [
  {
    id: "s1",
    nama: "Rahmat Hidayat, S.T.",
    lisensi: "SKB-73-2019-0142",
    wilayah: "Makassar",
    sertifikasi: "Surveyor Kadaster Berlisensi",
    status: "Bertugas",
    rating: 4.9,
  },
  {
    id: "s2",
    nama: "Sitti Nurhaliza, A.Md.",
    lisensi: "ASK-73-2021-0388",
    wilayah: "Gowa",
    sertifikasi: "Asisten Surveyor Kadaster",
    status: "Tersedia",
    rating: 4.8,
  },
  {
    id: "s3",
    nama: "Fajar Pratama, S.T.",
    lisensi: "SKA-GD-2020-0217",
    wilayah: "Makassar",
    sertifikasi: "Ahli Geodesi Madya – Topografi",
    status: "Bertugas",
    rating: 4.7,
  },
  {
    id: "s4",
    nama: "Hendra Wijaya",
    lisensi: "SKT-GNSS-2022-0531",
    wilayah: "Maros",
    sertifikasi: "Operator GNSS RTK & Total Station",
    status: "Tersedia",
    rating: 4.6,
  },
  {
    id: "s5",
    nama: "Andi Mappiare, S.T.",
    lisensi: "SKB-73-2018-0096",
    wilayah: "Takalar",
    sertifikasi: "Surveyor Kadaster Berlisensi",
    status: "Tersedia",
    rating: 4.8,
  },
];

type SeedPengajuan = Omit<Pengajuan, "biaya">;
const seedPengajuan: SeedPengajuan[] = [
  {
    id: "UL-2026-001",
    pemohon: "Hj. Nurhayati Dg. Ngai",
    layananId: "batas",
    alamat: "Jl. Perintis Kemerdekaan KM 10, Kel. Tamalanrea Indah, Kec. Tamalanrea",
    wilayah: "Makassar",
    alasHak: "SHM No. 02417/Tamalanrea",
    luasEstimasi: 450,
    luasTerukur: 446,
    tanggalPengajuan: "2026-07-14",
    tanggalSurvei: "2026-07-22",
    catatanAkses: "Masuk lewat lorong samping masjid, pagar seng warna hijau.",
    catatanSelisih:
      "Batas sisi timur bergeser ±0,4 m mengikuti pagar tetangga; patok BM-3 dipasang ulang.",
    tahap: "Peta Selesai",
    surveyorId: "s1",
    milikDemo: false,
  },
  {
    id: "UL-2026-002",
    pemohon: DEMO_CLIENT,
    layananId: "topografi",
    alamat: "Jl. Hertasning Baru, Kel. Kassi-Kassi, Kec. Rappocini",
    wilayah: "Makassar",
    alasHak: "SHGB No. 00891/Rappocini",
    luasEstimasi: 12_500,
    luasTerukur: 12_384,
    tanggalPengajuan: "2026-08-05",
    tanggalSurvei: "2026-08-18",
    catatanAkses: "Lahan kosong berpagar, kunci gerbang di pos satpam.",
    catatanSelisih:
      "Sisi selatan terpotong sempadan saluran drainase selebar ±1,5 m sehingga luas berkurang 116 m².",
    tahap: "Peta Selesai",
    surveyorId: "s3",
    milikDemo: true,
  },
  {
    id: "UL-2026-003",
    pemohon: "H. Abdul Rahman Dg. Sila",
    layananId: "pemecahan",
    alamat: "Jl. Tumanurung Raya, Kel. Batangkaluku, Kec. Somba Opu",
    wilayah: "Gowa",
    alasHak: "SHM No. 01175/Somba Opu",
    luasEstimasi: 1_800,
    luasTerukur: 1_812,
    tanggalPengajuan: "2026-09-09",
    tanggalSurvei: "2026-09-21",
    catatanAkses: "Lokasi di belakang ruko, akses mobil dari jalan tanah sisi utara.",
    catatanSelisih: "Luas terukur lebih 12 m²; batas barat mengikuti patok lama yang masih utuh.",
    tahap: "Peta Selesai",
    surveyorId: "s2",
    milikDemo: false,
  },
  {
    id: "UL-2026-004",
    pemohon: DEMO_CLIENT,
    layananId: "verifikasi",
    alamat: "Jl. Boulevard Raya Blok F, Kel. Masale, Kec. Panakkukang",
    wilayah: "Makassar",
    alasHak: "SHGB No. 03302/Panakkukang",
    luasEstimasi: 2_200,
    luasTerukur: null,
    tanggalPengajuan: "2026-10-12",
    tanggalSurvei: "2026-12-18",
    catatanAkses: "Area parkir ruko, koordinasi dengan pengelola gedung.",
    catatanSelisih: "",
    tahap: "Pengukuran Lapangan",
    surveyorId: "s1",
    milikDemo: true,
  },
  {
    id: "UL-2026-005",
    pemohon: "Yayasan Pendidikan Al-Ikhlas Pallangga",
    layananId: "topografi",
    alamat: "Jl. Poros Pallangga, Desa Bontoala, Kec. Pallangga",
    wilayah: "Gowa",
    alasHak: "AJB No. 214/2019/Pallangga",
    luasEstimasi: 8_400,
    luasTerukur: null,
    tanggalPengajuan: "2026-11-03",
    tanggalSurvei: "2026-12-16",
    catatanAkses: "Lahan persawahan, kendaraan parkir di halaman sekolah.",
    catatanSelisih: "",
    tahap: "Pengukuran Lapangan",
    surveyorId: "s3",
    milikDemo: false,
  },
  {
    id: "UL-2026-006",
    pemohon: "CV Mandai Agro Lestari",
    layananId: "batas",
    alamat: "Jl. Poros Bandara Lama, Kel. Hasanuddin, Kec. Mandai",
    wilayah: "Maros",
    alasHak: "SHM No. 00642/Mandai",
    luasEstimasi: 5_600,
    luasTerukur: null,
    tanggalPengajuan: "2026-11-20",
    tanggalSurvei: "2026-12-23",
    catatanAkses: "Kebun berpagar kawat, hubungi penjaga kebun sebelum datang.",
    catatanSelisih: "",
    tahap: "Jadwal Survei",
    surveyorId: "s4",
    milikDemo: false,
  },
  {
    id: "UL-2026-007",
    pemohon: DEMO_CLIENT,
    layananId: "pemecahan",
    alamat: "Jl. Baso Dg. Ngawing, Desa Je'netallasa, Kec. Pallangga",
    wilayah: "Gowa",
    alasHak: "SHM No. 02058/Pallangga",
    luasEstimasi: 3_750,
    luasTerukur: null,
    tanggalPengajuan: "2026-12-02",
    tanggalSurvei: "2026-12-28",
    catatanAkses: "Rencana 12 kavling, akses dari jalan beton perumahan.",
    catatanSelisih: "",
    tahap: "Jadwal Survei",
    surveyorId: "s2",
    milikDemo: true,
  },
  {
    id: "UL-2026-008",
    pemohon: "Syamsuddin Dg. Ngalle",
    layananId: "verifikasi",
    alamat: "Jl. Poros Galesong, Desa Bontoloe, Kec. Galesong",
    wilayah: "Takalar",
    alasHak: "Girik C No. 387 Persil 12",
    luasEstimasi: 950,
    luasTerukur: null,
    tanggalPengajuan: "2026-12-15",
    tanggalSurvei: "2027-01-06",
    catatanAkses: "Tanah pekarangan dekat pesisir, masuk dari lorong sekolah dasar.",
    catatanSelisih: "",
    tahap: "Verifikasi Berkas",
    surveyorId: null,
    milikDemo: false,
  },
];

export const SEED_PENGAJUAN: Pengajuan[] = seedPengajuan.map((p) => ({
  ...p,
  biaya: hitungEstimasiBiaya(p.layananId, p.luasEstimasi),
}));
