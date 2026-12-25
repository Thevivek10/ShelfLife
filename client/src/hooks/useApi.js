import { useCallback, useEffect, useState } from 'react';
import client, { getErrorMessage } from '../api/client';

// Loads data from the API and loads it again when the URL changes or reload() is called
export default function useApi(url) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    client
      .get(url)
      .then(({ data }) => active && setState({ data, error: '', loading: false }))
      .catch((error) => {
        if (active) setState({ data: null, error: getErrorMessage(error), loading: false });
      });
    // Ignore the answer if the user has already moved to another page
    return () => {
      active = false;
    };
  }, [url, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  return { ...state, reload };
}
