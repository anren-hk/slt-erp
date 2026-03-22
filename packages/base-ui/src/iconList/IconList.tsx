import { Popover, Tooltip } from 'antd';
import { clsx } from 'clsx';
import RcOverflow from 'rc-overflow';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { Image } from '../image/Image';
import type { IconListData, IconListProps } from './types';

const defaultIconSize = 32;
const defaultBorderRadius = 6;
const defaultListGap = 8;

/**
 * @description 通用图标列表
 * @author anye
 * @date 2023-11-29
 */
export const IconList = (props: IconListProps) => {
  const {
    className,
    itemWrapperClassName,
    list,
    iconSize = defaultIconSize,
    borderRadius = defaultBorderRadius,
    gap = defaultListGap,
  } = props;

  const showHiddenCountStyle = useMemo((): CSSProperties => {
    return {
      width: iconSize,
      height: iconSize,
      borderRadius,
      lineHeight: `${iconSize}px`,
    };
  }, [borderRadius, iconSize]);

  const renderItemWrapper = useCallback(
    (p: HTMLAttributes<HTMLElement>) => {
      const { className: itemClassName, ...restProps } = p;
      return (
        <div
          {...restProps}
          className={clsx(itemClassName, 'flex', itemWrapperClassName)}
        />
      );
    },
    [itemWrapperClassName],
  );

  const renderListItem = useCallback(
    (record: IconListData) => {
      return (
        <Tooltip title={record.label} key={record.key}>
          <div
            className="inline-flex shrink-0 grow-0 basis-auto"
            style={{
              paddingInlineEnd: gap,
              cursor: record.onClick ? 'pointer' : 'default',
            }}
            onClick={record.onClick}
          >
            <Image
              wrapperClassName="!inline-flex"
              style={{ borderRadius }}
              src={record.src}
              preview={false}
              width={iconSize}
              height={iconSize}
            />
          </div>
        </Tooltip>
      );
    },
    [borderRadius, gap, iconSize],
  );

  const renderPopoverContent = useCallback(
    (omittedRecords: Array<IconListData>): ReactNode => {
      return (
        <div className={clsx('flex w-full flex-row', className)}>
          {omittedRecords.map((r) => {
            return renderListItem(r);
          })}
        </div>
      );
    },
    [className, renderListItem],
  );

  const renderRest = useCallback(
    (omittedRecords: Array<IconListData>) => {
      return (
        <Popover content={renderPopoverContent(omittedRecords)} trigger="hover">
          <div
            className={clsx(
              'shrink-0 cursor-pointer bg-layout text-center text-text-secondary',
              iconSize < defaultIconSize && 'text-sm',
            )}
            style={showHiddenCountStyle}
          >
            +{omittedRecords.length}
          </div>
        </Popover>
      );
    },
    [iconSize, renderPopoverContent, showHiddenCountStyle],
  );

  return (
    <RcOverflow
      className={clsx('flex flex-1 flex-wrap', className)}
      data={list}
      itemComponent={renderItemWrapper}
      renderItem={renderListItem}
      renderRest={renderRest}
      maxCount="responsive"
    />
  );
};
