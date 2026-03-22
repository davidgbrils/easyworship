import type { BibleVerse, LiveState, MediaItem, SlideItem, Song } from "@easyworship/shared";
import { api } from "./client";

export async function ambilLagu(q = "") {
  const res = await api.get<{ data: Song[] }>("/songs", { params: { q } });
  return res.data.data;
}

export async function simpanLagu(payload: Pick<Song, "judul" | "lirik" | "kategori">) {
  const res = await api.post<{ data: Song; slides: string[] }>("/songs", payload);
  return res.data;
}

export async function ubahLagu(id: number, payload: Pick<Song, "judul" | "lirik" | "kategori">) {
  const res = await api.put<{ data: Song; slides: string[] }>(`/songs/${id}`, payload);
  return res.data;
}

export async function ambilKitab() {
  const res = await api.get<{ data: string[] }>("/bible/books");
  return res.data.data;
}

export async function ambilAyat(params: { kitab?: string; pasal?: number; q?: string }) {
  const res = await api.get<{ data: BibleVerse[] }>("/bible", { params });
  return res.data.data;
}

export async function ambilSlide() {
  const res = await api.get<{ data: SlideItem[] }>("/slides");
  return res.data.data;
}

export async function buatSlide(payload: { title: string; content: string; type: string; order_index: number }) {
  const res = await api.post<{ data: SlideItem }>("/slides", payload);
  return res.data.data;
}

export async function tampilkanSlide(slideId: number) {
  const res = await api.post<{ data: LiveState }>(`/slides/${slideId}/live`);
  return res.data.data;
}

export async function sinkronState() {
  const res = await api.post<{ data: LiveState }>("/slides/sync");
  return res.data.data;
}

export async function kontrolPlayback(play: boolean) {
  const res = await api.post<{ data: LiveState }>("/slides/playback", { play });
  return res.data.data;
}

export async function reorderSlide(ids: number[]) {
  await api.post("/slides/reorder", { ids });
}

export async function ambilMedia() {
  const res = await api.get<{ data: MediaItem[] }>("/media");
  return res.data.data;
}
