export type TipeTransisi = "fade" | "slide";

export interface OpsiRenderTeks {
  teks: string;
  warna?: string;
  ukuranFont?: number;
  posisiX?: number;
  posisiY?: number;
}

export interface OpsiTransisi {
  tipe: TipeTransisi;
  durasiMs?: number;
}
