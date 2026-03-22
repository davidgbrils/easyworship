import { NavLink, Outlet } from "react-router-dom";

const menus = [
  { to: "/", label: "Dashboard" },
  { to: "/lagu", label: "Lagu" },
  { to: "/alkitab", label: "Alkitab" },
  { to: "/editor", label: "Editor" },
  { to: "/live", label: "Live Control" },
  { to: "/media", label: "Media" },
  { to: "/remote", label: "Remote" },
  { to: "/auth", label: "Auth" }
];

export function AppShell() {
  return (
    <div className="min-h-screen text-teks">
      <header className="border-b border-white/10 bg-black/20 px-6 py-4 backdrop-blur">
        <h1 className="font-judul text-2xl font-bold">EasyWorship Modern</h1>
        <p className="text-sm text-white/75">Sistem presentasi gereja real-time multi layar</p>
      </header>

      <div className="mx-auto grid max-w-[1400px] grid-cols-[220px_1fr] gap-4 p-4">
        <aside className="panel h-fit p-3">
          <nav className="space-y-2">
            {menus.map((menu) => (
              <NavLink
                key={menu.to}
                to={menu.to}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm transition ${
                    isActive ? "bg-aksen text-black" : "bg-white/5 hover:bg-white/10"
                  }`
                }
              >
                {menu.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="transisi-masuk">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
