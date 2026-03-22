import { useMemo } from 'react';

export const useTableSelectColumns = () => {
  const columns = useMemo(() => {
    return [];
  }, []);

  return { columns };
};
