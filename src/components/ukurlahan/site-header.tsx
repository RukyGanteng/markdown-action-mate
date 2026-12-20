import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";

import { useStore } from "@/lib/ukurlahan/store";
import { cn } from "@/lib/utils";

import { LogoMark } from "./logo";

const navClass =
  "whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground";
const navActive = { className: "bg-primary-soft text-primary" };

export function SiteHeader() {
  const { role, setRole, hydrated } = useStore();
  const navigate = useNavigate();

  const pilih = (r: "client" | "admin") => {
    setRole(r);
    toast.success(r === "client" ? "Mode Client aktif" : "Mode Admin aktif");
    void navigate({ to: r === "client" ? "/klien" : "/admin" });
  };

  const keluar = () => {
    setRole("guest");
    toast("Anda telah keluar");
    void navigate({ to: "/" });
  };

  const tombol = (r: "client" | "admin", label: string, Icon: typeof UserRound) => (
    <button
      type="button"
      aria-pressed={hydrated && role === r}
      onClick={() => pilih(r)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
        hydrated && role === r
          ? r === "admin"
            ? "bg-gold text-gold-foreground shadow-soft"
            : "bg-primary text-primary-foreground shadow-soft"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <LogoMark />
          <span className="text-lg font-extrabold tracking-tight">
            Ukur<span className="text-primary">Lahan</span>
          </span>
        </Link>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-2 md:order-3">
          <div
            role="group"
            aria-label="Role Switcher"
            className="flex items-center rounded-full border bg-muted p-1"
          >
            {tombol("client", "Client", UserRound)}
            {tombol("admin", "Admin", ShieldCheck)}
          </div>
          {hydrated && role !== "guest" && (
            <button
              type="button"
              onClick={keluar}
              aria-label="Keluar"
              title="Keluar"
              className="flex size-9 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <LogOut className="size-4" />
            </button>
          )}
        </div>

        <nav
          aria-label="Navigasi utama"
          className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 md:order-2 md:mx-0 md:ml-4 md:w-auto md:px-0"
        >
          <Link to="/" className={navClass} activeProps={navActive} activeOptions={{ exact: true }}>
            Beranda
          </Link>
          <Link to="/layanan" className={navClass} activeProps={navActive}>
            Layanan & Surveyor
          </Link>
          <Link to="/klien" className={navClass} activeProps={navActive}>
            Portal Client
          </Link>
          <Link to="/admin" className={navClass} activeProps={navActive}>
            Dashboard Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
