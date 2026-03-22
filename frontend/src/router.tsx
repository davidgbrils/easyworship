import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/AppShell";

const DashboardPage = lazy(() => import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const SongsPage = lazy(() => import("@/pages/SongsPage").then((m) => ({ default: m.SongsPage })));
const BiblePage = lazy(() => import("@/pages/BiblePage").then((m) => ({ default: m.BiblePage })));
const EditorPage = lazy(() => import("@/pages/EditorPage").then((m) => ({ default: m.EditorPage })));
const LiveControlPage = lazy(() => import("@/pages/LiveControlPage").then((m) => ({ default: m.LiveControlPage })));
const MediaPage = lazy(() => import("@/pages/MediaPage").then((m) => ({ default: m.MediaPage })));
const RemotePage = lazy(() => import("@/pages/RemotePage").then((m) => ({ default: m.RemotePage })));
const AuthPage = lazy(() => import("@/pages/AuthPage").then((m) => ({ default: m.AuthPage })));

export function AppRouter() {
  return (
    <Suspense fallback={<div className="panel p-4">Memuat halaman...</div>}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/lagu" element={<SongsPage />} />
          <Route path="/alkitab" element={<BiblePage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/live" element={<LiveControlPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/remote" element={<RemotePage />} />
          <Route path="/auth" element={<AuthPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
