"use client";

import { ThemeProvider } from "next-themes";
import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";

// Fournisseur pour tous les contextes de l'application
export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  // Éviter les problèmes d'hydratation
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        {mounted ? children : <div style={{ visibility: "hidden" }}>{children}</div>}
      </ThemeProvider>
    </SessionProvider>
  );
} 