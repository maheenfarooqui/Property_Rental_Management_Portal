import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client.js";

// Loads data from the API. Pass null as url to skip. reload() refreshes without hiding the old data.
export default function useFetch(url, params) {
  const [state, setState] = useState({ data: null, error: "", loading: Boolean(url) });
  const [version, setVersion] = useState(0);
  const query = JSON.stringify(params || {});

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setState((current) => ({ ...current, error: "", loading: true }));

    api
      .get(url, { params: JSON.parse(query), signal: controller.signal })
      .then(({ data }) => setState({ data, error: "", loading: false }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ data: null, error: getErrorMessage(error), loading: false });
      });

    return () => controller.abort();
  }, [url, query, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
