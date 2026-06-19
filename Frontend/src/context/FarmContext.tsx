import { createContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listFarms } from "../api/farms";
import { getSelectedFarmId, setSelectedFarmId as persistSelectedFarmId } from "../lib/storage";
import { Farm } from "../types/api";
import { useAuth } from "../hooks/useAuth";

interface FarmContextValue {
  farms: Farm[];
  farmsLoading: boolean;
  selectedFarmId: string | null;
  selectedFarm: Farm | null;
  setSelectedFarmId: (farmId: string) => void;
}

export const FarmContext = createContext<FarmContextValue | null>(null);

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [selectedFarmId, setSelectedFarmIdState] = useState<string | null>(getSelectedFarmId());

  const farmsQuery = useQuery({
    queryKey: ["farms"],
    queryFn: listFarms,
    enabled: !!token
  });

  useEffect(() => {
    if (!farmsQuery.data || farmsQuery.data.length === 0) return;
    if (!selectedFarmId || !farmsQuery.data.some((farm) => farm.id === selectedFarmId)) {
      const fallback = farmsQuery.data[0].id;
      persistSelectedFarmId(fallback);
      setSelectedFarmIdState(fallback);
    }
  }, [farmsQuery.data, selectedFarmId]);

  function setSelectedFarmId(farmId: string) {
    persistSelectedFarmId(farmId);
    setSelectedFarmIdState(farmId);
  }

  const selectedFarm = useMemo(
    () => farmsQuery.data?.find((farm) => farm.id === selectedFarmId) ?? null,
    [farmsQuery.data, selectedFarmId]
  );

  const value = useMemo<FarmContextValue>(
    () => ({
      farms: farmsQuery.data ?? [],
      farmsLoading: farmsQuery.isLoading,
      selectedFarmId,
      selectedFarm,
      setSelectedFarmId
    }),
    [farmsQuery.data, farmsQuery.isLoading, selectedFarm, selectedFarmId]
  );

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>;
}
