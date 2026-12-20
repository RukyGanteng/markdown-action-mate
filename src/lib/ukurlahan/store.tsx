import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  SEED_PENGAJUAN,
  SEED_SURVEYOR,
  hitungEstimasiBiaya,
  type LayananId,
  type Pengajuan,
  type Role,
  type Surveyor,
  type Tahap,
  type Wilayah,
} from "./data";

const DATA_KEY = "ukurlahan:data:v1";
const ROLE_KEY = "ukurlahan:role:v1";

interface DataState {
  surveyor: Surveyor[];
  pengajuan: Pengajuan[];
}

export interface PengajuanBaru {
  pemohon: string;
  layananId: LayananId;
  alamat: string;
  wilayah: Wilayah;
  alasHak: string;
  luasEstimasi: number;
  tanggalSurvei: string;
  catatanAkses: string;
}

export interface SurveyorBaru {
  nama: string;
  lisensi: string;
  wilayah: Wilayah;
  sertifikasi: string;
  rating: number;
}

interface StoreValue extends DataState {
  role: Role;
  hydrated: boolean;
  setRole: (role: Role) => void;
  addPengajuan: (input: PengajuanBaru) => Pengajuan;
  setTahap: (id: string, tahap: Tahap) => void;
  assignSurveyor: (id: string, surveyorId: string | null) => void;
  inputHasil: (id: string, luasTerukur: number, catatanSelisih: string, selesai: boolean) => void;
  addSurveyor: (input: SurveyorBaru) => void;
  toggleStatusSurveyor: (id: string) => void;
  deleteSurveyor: (id: string) => void;
  resetData: () => void;
}

const seed = (): DataState => ({ surveyor: SEED_SURVEYOR, pengajuan: SEED_PENGAJUAN });

function parseData(raw: string | null): DataState | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v !== "object" || v === null) return null;
    const rec = v as Record<string, unknown>;
    const surveyor = rec["surveyor"];
    const pengajuan = rec["pengajuan"];
    if (!Array.isArray(surveyor) || !Array.isArray(pengajuan)) return null;
    return { surveyor: surveyor as Surveyor[], pengajuan: pengajuan as Pengajuan[] };
  } catch {
    return null;
  }
}

function parseRole(raw: string | null): Role {
  return raw === "client" || raw === "admin" ? raw : "guest";
}

function hariIni(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function idBerikut(list: Pengajuan[], tahun: string): string {
  const max = list.reduce((acc, p) => {
    const n = Number(p.id.split("-")[2]);
    return Number.isFinite(n) && n > acc ? n : acc;
  }, 0);
  return `UL-${tahun}-${String(max + 1).padStart(3, "0")}`;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataState>(seed);
  const [role, setRoleState] = useState<Role>("guest");
  const [hydrated, setHydrated] = useState(false);

  // Muat data tersimpan setelah halaman tampil di browser.
  useEffect(() => {
    const saved = parseData(window.localStorage.getItem(DATA_KEY));
    if (saved) setData(saved);
    setRoleState(parseRole(window.localStorage.getItem(ROLE_KEY)));
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === DATA_KEY) {
        const next = parseData(e.newValue);
        if (next) setData(next);
      }
      if (e.key === ROLE_KEY) setRoleState(parseRole(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }, [data, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(ROLE_KEY, role);
  }, [role, hydrated]);

  const setRole = useCallback((r: Role) => setRoleState(r), []);

  const addPengajuan = useCallback(
    (input: PengajuanBaru): Pengajuan => {
      const tanggal = hariIni();
      const baru: Pengajuan = {
        ...input,
        id: idBerikut(data.pengajuan, tanggal.slice(0, 4)),
        luasTerukur: null,
        tanggalPengajuan: tanggal,
        catatanSelisih: "",
        tahap: "Verifikasi Berkas",
        surveyorId: null,
        biaya: hitungEstimasiBiaya(input.layananId, input.luasEstimasi),
        milikDemo: true,
      };
      setData((s) => ({ ...s, pengajuan: [baru, ...s.pengajuan] }));
      return baru;
    },
    [data.pengajuan],
  );

  const ubah = useCallback((id: string, patch: Partial<Pengajuan>) => {
    setData((s) => ({
      ...s,
      pengajuan: s.pengajuan.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ...data,
      role,
      hydrated,
      setRole,
      addPengajuan,
      setTahap: (id, tahap) => ubah(id, { tahap }),
      assignSurveyor: (id, surveyorId) => ubah(id, { surveyorId }),
      inputHasil: (id, luasTerukur, catatanSelisih, selesai) =>
        ubah(id, { luasTerukur, catatanSelisih, ...(selesai ? { tahap: "Peta Selesai" } : {}) }),
      addSurveyor: (input) =>
        setData((s) => ({
          ...s,
          surveyor: [...s.surveyor, { ...input, id: `s${Date.now()}`, status: "Tersedia" }],
        })),
      toggleStatusSurveyor: (id) =>
        setData((s) => ({
          ...s,
          surveyor: s.surveyor.map((x) =>
            x.id === id ? { ...x, status: x.status === "Tersedia" ? "Bertugas" : "Tersedia" } : x,
          ),
        })),
      deleteSurveyor: (id) =>
        setData((s) => ({
          surveyor: s.surveyor.filter((x) => x.id !== id),
          pengajuan: s.pengajuan.map((p) => (p.surveyorId === id ? { ...p, surveyorId: null } : p)),
        })),
      resetData: () => setData(seed()),
    }),
    [data, role, hydrated, setRole, addPengajuan, ubah],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return ctx;
}
