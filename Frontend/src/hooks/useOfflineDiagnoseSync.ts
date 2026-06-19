import { useCallback, useEffect, useState } from "react";
import { diagnoseCropImage } from "../api/ai";
import {
  blobToFile,
  listPendingDiagnoseItems,
  PendingDiagnoseItem,
  removePendingDiagnoseItem
} from "../lib/offlineDiagnoseQueue";
import { useOnlineStatus } from "./useOnlineStatus";

export function useOfflineDiagnoseSync(onSynced?: (count: number) => void) {
  const online = useOnlineStatus();
  const [pending, setPending] = useState<PendingDiagnoseItem[]>([]);
  const [syncing, setSyncing] = useState(false);

  const refresh = useCallback(async () => {
    const items = await listPendingDiagnoseItems();
    setPending(items);
    return items;
  }, []);

  const syncPending = useCallback(async () => {
    if (!online || syncing) return { synced: 0, failed: 0 };

    setSyncing(true);
    let synced = 0;
    let failed = 0;

    try {
      const items = await listPendingDiagnoseItems();
      for (const item of items) {
        try {
          const file = blobToFile(item);
          await diagnoseCropImage(item.farmId, file, {
            cropId: item.cropId,
            notes: item.notes
          });
          await removePendingDiagnoseItem(item.id);
          synced += 1;
        } catch {
          failed += 1;
        }
      }
      await refresh();
      if (synced > 0) onSynced?.(synced);
    } finally {
      setSyncing(false);
    }

    return { synced, failed };
  }, [online, syncing, refresh, onSynced]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!online) return;
    void (async () => {
      const items = await listPendingDiagnoseItems();
      if (items.length > 0) await syncPending();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  return { pending, online, syncing, refresh, syncPending };
}
