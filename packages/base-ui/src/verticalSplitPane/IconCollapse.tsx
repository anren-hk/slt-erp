import { LeftOutlined, UpOutlined } from '@ant-design/icons';
import clsx from 'clsx';
import type { IconBaseProps } from '@ant-design/icons/lib/components/Icon';
import { Flex } from 'antd';
import React, { useMemo } from 'react';

type Props = {
  /** 是否垂直
   * @default true
   */
  vertical?: boolean;
  /** 是否已收起 */
  collapsed: boolean;
} & IconBaseProps;

/**
 * @description 展开/收起 图标
 * @author anye
 * @date 2023-11-23
 */
export const IconCollapse = (props: Props) => {
  // props
  const {
    className,
    collapsed,
    vertical = true,
    onClick,
    ...restProps
  } = props;

  const wrapStyle = useMemo(
    (): React.CSSProperties =>
      vertical
        ? {
            background: 'linear-gradient(to right, white, #E6F4FF)',
            width: 14,
            height: 48,
            borderTopRightRadius: 6,
            borderBottomRightRadius: 6,
          }
        : {
            background: 'linear-gradient(to bottom, white, #E6F4FF)',
            width: 48,
            height: 14,
            borderBottomRightRadius: 6,
            borderBottomLeftRadius: 6,
          },
    [vertical],
  );

  return (
    <Flex
      justify="center"
      align="center"
      className={clsx(
        'z-10 cursor-pointer border border-solid border-primary-border bg-layout text-[10px] text-primary-border',
      )}
      style={wrapStyle}
      onClick={onClick}
    >
      {vertical ? (
        <LeftOutlined
          className={clsx(collapsed && 'rotate-180', className)}
          {...restProps}
        />
      ) : (
        <UpOutlined
          className={clsx(collapsed && 'rotate-180', className)}
          {...restProps}
        />
      )}
    </Flex>
  );
};
