import { Flex } from '@slt/base-ui';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { twMerge } from 'tailwind-merge';

interface Props {
  isActive: boolean;
}

export const WarehouseTabChildren = ({
  isActive,
  children,
}: PropsWithChildren<Props>) => {
  const [isInit, setIsInit] = useState(false);

  useEffect(() => {
    if (isActive) {
      setIsInit(true);
    }
  }, [isActive]);

  if (!isInit) {
    return null;
  }

  return (
    <Flex className={twMerge('h-full w-full', !isActive && 'hidden')}>
      {children}
    </Flex>
  );
};
