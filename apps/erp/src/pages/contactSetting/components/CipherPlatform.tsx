import { IconList, type IconListData } from '@slt/base-ui';
import type { PlatformVO } from '@slt/services';
import { useMemo } from 'react';

interface CipherPlatformProps {
  value?: PlatformVO[];
}

export const CipherPlatform = ({ value = [] }: CipherPlatformProps) => {
  const iconList = useMemo(() => {
    return value.map((item) => {
      return {
        src: item.logo,
        key: item.code,
        label: item.name,
      };
    }) as IconListData[];
  }, [value]);

  return value.length ? (
    <IconList borderRadius="20%" gap={4} iconSize={16} list={iconList} />
  ) : (
    '-'
  );
};
