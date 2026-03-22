import { CaretDownOutlined, CaretUpOutlined } from '@ant-design/icons';
import { clsx } from 'clsx';
import { Typography } from '../typography/Typography';
import type {
  SortQueryOptionConfig,
  SortQueryOptionType,
  SortQueryValue,
} from './types';
import { Divider, Space } from 'antd';
import { Flex } from 'antd/lib';

type Props = {
  record: SortQueryOptionConfig;
  sortValue: SortQueryValue | undefined;
  onSortValueChange: (params: {
    value: SortQueryValue;
    type: SortQueryOptionType | undefined;
  }) => void;
};

/**
 * @description 统一排序查询组件 - 单项
 * @author anye
 * @date 2024-03-18
 */
export const SortQueryItem = (props: Props) => {
  const { record, sortValue, onSortValueChange } = props;
  const selected = sortValue?.field === record.field;
  const isAsc = selected && sortValue?.order === 'ascend';
  const isDesc = selected && sortValue?.order === 'descend';
  const isSwitch = record.type === 'switch';

  return (
    <div
      className="flex cursor-pointer select-none flex-row items-center gap-xxs"
      onClick={() => {
        onSortValueChange({
          value: { field: record.field },
          type: record.type,
        });
      }}
    >
      <Divider className="!ml-0 !mr-base" type="vertical" />

      <Typography.Text
        className={clsx('text-base', selected && '!text-primary')}
      >
        {record.text}
      </Typography.Text>

      {isSwitch ? (
        <Flex vertical>
          <CaretUpOutlined
            className={clsx(
              'translate-y-[2px] text-sm',
              isAsc ? '!text-primary' : 'text-text-secondary',
            )}
          />
          <CaretDownOutlined
            className={clsx(
              '-translate-y-[2px] text-sm',
              isDesc ? '!text-primary' : 'text-text-secondary',
            )}
          />
        </Flex>
      ) : null}
    </div>
  );
};
