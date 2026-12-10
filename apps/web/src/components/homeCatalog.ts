import { createContext, useContext, useLayoutEffect } from "react";

export const SetHomeCatalog = createContext<(on: boolean) => void>(() => {});

export function useHomeCatalog() {
  const setHomeCatalog = useContext(SetHomeCatalog);
  useLayoutEffect(() => {
    setHomeCatalog(true);
    return () => setHomeCatalog(false);
  }, [setHomeCatalog]);
}
