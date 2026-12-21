
"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    async function applySavedTheme() {
      const { data } = await supabase.auth.getUser();
      const theme =
        data.user?.user_metadata?.preferred_theme === "dark"
          ? "dark"
          : "light";

      document.documentElement.classList.toggle(
        "dark",
        theme === "dark"
      );
    }

    applySavedTheme();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const theme =
        session?.user?.user_metadata?.preferred_theme === "dark"
          ? "dark"
          : "light";

      document.documentElement.classList.toggle(
        "dark",
        theme === "dark"
      );
    });

    return () => subscription.unsubscribe();
  }, []);

  return <>{children}</>;
}
