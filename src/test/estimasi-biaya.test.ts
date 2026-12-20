import { describe, expect, it } from "vitest";

import { LAYANAN, hitungEstimasiBiaya } from "@/lib/ukurlahan/data";

describe("estimasi biaya otomatis", () => {
  it("menghitung biaya dasar + tarif per m² × luas", () => {
    expect(hitungEstimasiBiaya("batas", 450)).toBe(1_500_000 + 1_500 * 450);
    expect(hitungEstimasiBiaya("topografi", 12_500)).toBe(3_500_000 + 2_500 * 12_500);
  });

  it("berbeda untuk tiap jenis layanan pada luas yang sama", () => {
    const hasil = new Set(LAYANAN.map((l) => hitungEstimasiBiaya(l.id, 1_000)));
    expect(hasil.size).toBe(LAYANAN.length);
  });

  it("naik saat luas bertambah dan memakai biaya dasar saat luas kosong", () => {
    expect(hitungEstimasiBiaya("verifikasi", 2_000)).toBeGreaterThan(
      hitungEstimasiBiaya("verifikasi", 1_000),
    );
    expect(hitungEstimasiBiaya("pemecahan", 0)).toBe(2_500_000);
    expect(hitungEstimasiBiaya("pemecahan", Number.NaN)).toBe(2_500_000);
  });
});
