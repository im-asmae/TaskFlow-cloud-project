import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../services/api";

/** Charge des données et expose les états chargement / erreur / rechargement. */
export function useAsync<T>(loader: (signal: AbortSignal) => Promise<T>, key: string) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean; key: string }>(
    { loading: true, key });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ data: s.key === key ? s.data : undefined, loading: true, key }));
    loader(controller.signal)
      .then((data) => { if (!controller.signal.aborted) setState({ data, loading: false, key }); })
      .catch((e) => { if (!controller.signal.aborted) setState({ error: errorMessage(e), loading: false, key }); });
    return () => controller.abort();
    // `key` décrit tous les paramètres du chargement
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state.key === key ? state : { loading: true, data: undefined, error: undefined };
  return { data: current.data, error: current.error, loading: current.loading, reload };
}
