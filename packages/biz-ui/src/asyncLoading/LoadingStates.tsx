import React, { useEffect, useState } from 'react';
import { FullSpin } from '@slt/base-ui';

export const DefaultLoading = () => (
  <div className="loading-indicator flex h-full flex-col items-center justify-center">
    <div className="spinner" />
    <FullSpin spinning />
  </div>
);

export const ProgressiveDelayWrapper: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return show ? <>{children}</> : null;
};
