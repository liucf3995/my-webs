import { useEffect } from "react";
import { startSync } from "@/lib/sync";

export function useSync(userId: string | undefined) {
  useEffect(() => {
    if (!userId) return;
    return startSync(userId);
  }, [userId]);
}
