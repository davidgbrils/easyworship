import { create } from "zustand";
import type { LiveState, SlideItem } from "@easyworship/shared";

type AppState = {
  slides: SlideItem[];
  liveState: LiveState;
  selectedSlideId: number | null;
  setSlides: (slides: SlideItem[]) => void;
  setLiveState: (state: LiveState) => void;
  setSelectedSlideId: (id: number | null) => void;
  reorderSlides: (from: number, to: number) => void;
};

export const useAppStore = create<AppState>((set) => ({
  slides: [],
  liveState: { current_slide: null, is_playing: false },
  selectedSlideId: null,
  setSlides: (slides) => set({ slides }),
  setLiveState: (liveState) => set({ liveState }),
  setSelectedSlideId: (selectedSlideId) => set({ selectedSlideId }),
  reorderSlides: (from, to) =>
    set((state) => {
      const next = [...state.slides];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return {
        slides: next.map((slide, idx) => ({ ...slide, order_index: idx }))
      };
    })
}));
