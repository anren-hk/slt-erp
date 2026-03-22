import { Button, DownOutlined, Empty, Flex, Popover, Tag } from '@slt/base-ui';
import { useMemo, type ReactElement } from 'react';
import type { MarketQueryPopoverProps } from './MarketQueryPopover.type';

/**
 * @description 选品市场条件筛选 - 气泡选项
 * @author anye
 * @date 2024-12-02
 */
export const MarketQueryPopover = (props: MarketQueryPopoverProps) => {
  const { item, value, onChange } = props;
  const { options, label } = item;

  const curVal = useMemo(() => {
    return options.find((r) => {
      if (Array.isArray(value)) {
        return value.includes(r.value);
      } else {
        return value === r.value;
      }
    });
  }, [options, value]);

  const popoverContent = useMemo((): ReactElement => {
    if (!options.length) {
      return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    }

    return (
      <Flex className="max-w-[275px]" vertical={false} wrap gap={8}>
        {options.map((r) => {
          const selected = curVal?.value === r.value;

          return (
            <Button
              key={r.value}
              variant="filled"
              color={selected ? 'primary' : 'default'}
              size="small"
              onClick={() => {
                onChange?.(r.value);
              }}
            >
              {r.label}
            </Button>
          );
        })}
      </Flex>
    );
  }, [curVal?.value, onChange, options]);

  return (
    <Popover trigger="click" placement="bottom" content={popoverContent}>
      <Tag.CheckableTag checked={!!curVal}>
        {curVal ? `${label}：${curVal.label}` : label}
        <DownOutlined className="ml-xxs" />
      </Tag.CheckableTag>
    </Popover>
  );
};
