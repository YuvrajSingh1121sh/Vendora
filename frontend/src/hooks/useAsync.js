import { useCallback, useEffect, useState } from 'react';

// Loads data for a page and tracks the three states every page needs:
//   status: 'loading' | 'success' | 'error'
//
// Usage (wrap the loader in useCallback so it only re-runs when it should):
//   const loadProducts = useCallback(() => getMyProducts(), []);
//   const { status, data, error, reload, setData } = useAsync(loadProducts);
export const useAsync = (loader) => {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false; // stops an old answer overwriting a newer one
    loader()
      .then((data) => !cancelled && setState({ status: 'success', data, error: null }))
      .catch((error) => !cancelled && setState({ status: 'error', data: null, error }));
    return () => {
      cancelled = true;
    };
  }, [loader, reloadKey]);

  // "Try again": show the spinner, then run the loader again.
  const reload = useCallback(() => {
    setState((current) => ({ ...current, status: 'loading', error: null }));
    setReloadKey((key) => key + 1);
  }, []);

  // Lets a page update the list straight away after a change (e.g. a product is deleted).
  const setData = useCallback((updater) => {
    setState((current) => ({
      ...current,
      data: typeof updater === 'function' ? updater(current.data) : updater,
    }));
  }, []);

  return { ...state, reload, setData };
};
