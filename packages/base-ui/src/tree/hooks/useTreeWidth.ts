import { useEffect, useState } from 'react';

type Props = {
  /** 默认宽度，不填为100% */
  defaultWidth?: number | string;
};

export const useTreeWidth = (props: Props) => {
  const { defaultWidth = '100%' } = props;

  const [width, setWidth] = useState<string | number>(defaultWidth);

  useEffect(() => {
    setWidth(defaultWidth);
  }, [defaultWidth]);

  return {
    width,
  };
};
