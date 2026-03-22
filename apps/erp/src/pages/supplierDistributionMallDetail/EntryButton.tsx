import { Flex, Image, Typography } from '@slt/base-ui';
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import type { EntryButtonProps } from './types';

/**
 * @description 分销商城管理 - 顶部入口按扭
 * @author anye
 * @date 2024-12-04
 */
export const EntryButton = (props: EntryButtonProps) => {
  const { icon, label, onClick } = props;

  const [hovering, setHovering] = useState(false);

  return (
    <Flex
      className="cursor-pointer select-none"
      vertical
      align="center"
      justify="center"
      onClick={onClick}
      onMouseEnter={() => {
        setHovering(true);
      }}
      onMouseLeave={() => {
        setHovering(false);
      }}
    >
      <Image src={icon} width={48} height={48} preview={false} />

      <Typography.Text
        className={twMerge(
          'mt-xxs text-text-secondary',
          hovering && 'text-primary',
        )}
      >
        {label}
      </Typography.Text>
    </Flex>
  );
};
