"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * İstemci telemetri — sunucu analytics modülünü dinamik çağırmaz;
 * beacon/console için hafif istemci olayı.
 * Varsayım: sağlayıcı adapter'ı Faz 10'da gerçek SDK ile değiştirilir.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (process.env.NODE_ENV === "test") return;
    console.info("[analytics]", { name: "page_view", path: pathname });
  }, [pathname]);

  return null;
}
