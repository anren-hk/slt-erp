import { useEffect, useState } from 'react';

/**
 * @description 判断是否在iframe内嵌
 * @returns boolean
 */
export const useInIframe = (): boolean => {
  const [isInIframe, setIsInIframe] = useState(true);

  useEffect(() => {
    setIsInIframe(window.self !== window.top);
  }, []);

  return isInIframe;
};
