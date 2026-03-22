import { Typography } from '@slt/base-ui';
import type { PropsWithChildren } from 'react';

export const DataTitle = (props: PropsWithChildren) => {
  return (
    <Typography.Text className="font-bold text-lg text-text">
      {props.children}
    </Typography.Text>
  );
};
