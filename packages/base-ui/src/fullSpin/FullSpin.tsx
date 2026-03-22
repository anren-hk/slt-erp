import { Spin } from 'antd';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { FullSpinProps } from './types';

/**
 * 铺满父级的 loading
 */
export const FullSpin = (props: FullSpinProps) => {
  const { className, style, spinning = false } = props;

  return spinning ? (
    <Spin
      className={clsx(
        twMerge(
          '!absolute left-0 top-0 z-20 !flex h-full w-full items-center justify-center bg-white/40',
        ),
        className,
      )}
      style={style}
    />
  ) : null;
};
