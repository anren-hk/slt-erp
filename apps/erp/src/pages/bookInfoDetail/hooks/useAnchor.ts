import { useCallback, useState } from 'react';

export const useAnchor = () => {
  const [currentAnchor, setCurrentAnchor] = useState<string>('#keyInfo');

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
