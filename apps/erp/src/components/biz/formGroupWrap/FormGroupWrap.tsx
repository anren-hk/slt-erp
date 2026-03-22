import { Flex, Typography } from '@slt/base-ui';
import type { PropsWithChildren } from 'react';
import { twMerge } from 'tailwind-merge';

export interface FormGroupWrapProps {
  className?: string;
  id?: string;
  title: string;
}

export const FormGroupWrap = (props: PropsWithChildren<FormGroupWrapProps>) => {
  const { children, className, title, id } = props;
  return (
    <Flex
      vertical
      gap={8}
      className={twMerge('bg-white px-sm py-xs', className)}
      id={id}
    >
      <Typography.Text className="text-lg font-strong text-text">
        {title}
      </Typography.Text>
      {children}
    </Flex>
  );
};
