import { useCallback, useState } from 'react';

export const useAnchor = (defaultAnchor?: string) => {
  const [currentAnchor, setCurrentAnchor] = useState<string>(
    defaultAnchor ?? '#baseInfo',
  );

  const getCurrentAnchor = useCallback(() => {
    return currentAnchor;
  }, [currentAnchor]);

  const onChange = useCallback((key: string) => {
    if (key.length) {
      setCurrentAnchor(key);
    }
  }, []);

  return { currentAnchor, getCurrentAnchor, onChange };
};
