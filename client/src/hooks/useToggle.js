import { useState, useCallback } from 'react';

export function useToggle(initialState = false) {
  const [state, setState] = useState(Boolean(initialState));

  const toggle = useCallback((override) => {
    setState((prev) => (typeof override === 'boolean' ? override : !prev));
  }, []);

  return [state, toggle];
}

export default useToggle;
