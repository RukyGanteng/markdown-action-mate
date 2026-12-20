import { LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStore } from "@/lib/ukurlahan/store";

export function RoleGate({
  need,
  children,
}: {
  need: "client" | "admin";
  children: ReactNode;
}) {
  const { role, hydrated, setRole } = useStore();
  const label = need === "client" ? "Client" : "Admin";

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10 sm:px-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (role !== need) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <LockKeyhole className="size-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">Halaman khusus {label}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {role === "guest"
            ? `Anda belum masuk. Masuk sebagai ${label} untuk membuka halaman ini.`
            : `Anda sedang berada di mode ${role === "client" ? "Client" : "Admin"}. Pindah ke mode ${label} untuk melanjutkan.`}
        </p>
        <Button
          size="lg"
          className="mt-6"
          onClick={() => {
            setRole(need);
            toast.success(`Masuk sebagai ${label}`);
          }}
        >
          Masuk sebagai {label}
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
