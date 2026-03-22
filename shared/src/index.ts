export type JenisSlide = "song" | "bible" | "sermon" | "media";

export interface Song {
  id: number;
  judul: string;
  lirik: string;
  kategori: string;
  created_at: string;
}

export interface BibleVerse {
  id: number;
  kitab: string;
  pasal: number;
  ayat: number;
  isi: string;
}

export interface SlideItem {
  id: number;
  title: string;
  content: string;
  type: JenisSlide;
  order_index: number;
  template_id?: string;
  background?: string;
  stage_text?: string;
}

export interface MediaItem {
  id: string;
  name: string;
  type: string;
  url: string;
  created_at: string;
  bucket_name: string;
}

export interface LiveState {
  current_slide: SlideItem | null;
  is_playing: boolean;
}

export interface WsEvent<T = unknown> {
  type: "slide_change" | "sync_state" | "play_pause";
  data: T;
}
