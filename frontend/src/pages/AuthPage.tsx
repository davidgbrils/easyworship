import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [pesan, setPesan] = useState("");

  async function submit() {
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setPesan(error ? error.message : "Login berhasil");
      return;
    }

    const { error } = await supabase.auth.signUp({ email, password });
    setPesan(error ? error.message : "Registrasi berhasil, cek email verifikasi");
  }

  return (
    <div className="mx-auto max-w-md panel p-4">
      <p className="mb-3 text-xl font-bold">Supabase Auth</p>
      <div className="mb-3 flex gap-2">
        <button onClick={() => setMode("login")} className={`rounded px-3 py-2 ${mode === "login" ? "bg-aksen text-black" : "bg-white/10"}`}>
          Login
        </button>
        <button onClick={() => setMode("register")} className={`rounded px-3 py-2 ${mode === "register" ? "bg-aksen2 text-black" : "bg-white/10"}`}>
          Register
        </button>
      </div>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mb-2 w-full rounded border border-white/20 bg-black/20 px-3 py-2"
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mb-3 w-full rounded border border-white/20 bg-black/20 px-3 py-2"
        placeholder="Password"
      />
      <button onClick={() => void submit()} className="w-full rounded bg-aksen px-3 py-2 font-bold text-black">
        {mode === "login" ? "Masuk" : "Daftar"}
      </button>
      {pesan && <p className="mt-2 text-sm text-white/80">{pesan}</p>}
    </div>
  );
}
