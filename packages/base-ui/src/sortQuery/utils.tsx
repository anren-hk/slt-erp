import { CaretDownOutlined, CaretUpOutlined } from '@ant-design/icons';
import type { SortOrder } from '@slt/utils';
import { Fragment, type ReactElement } from 'react';
import { twMerge } from 'tailwind-merge';
import { Typography } from '../typography/Typography';

const subOptionValueSplit = '_';

/** 生成下拉框内选项的 value */
export const getSubOptionValue = (field: string, order: SortOrder) => {
  if (!order) {
    return field;
  }
  return `${field}${subOptionValueSplit}${order}`;
};

/** 若下拉框内选项不带排序，则直接返回 field；反之返回 field（第一个） 和 order（第二个） */
export const getSubOptionFieldAndOrder = (
  value: string,
): string | [string, NonNullable<SortOrder>] => {
  if (!value.includes(subOptionValueSplit)) {
    return value;
  }

  const splited = value.split(subOptionValueSplit);
  return [`${splited[0]}`, `${splited[1]}` as NonNullable<SortOrder>];
};

/** 下拉选项中的文字 */
export const renderDropdownItemText = (p: {
  text: string;
  selected: boolean;
  direction?: 'up' | 'down';
}): ReactElement => {
  const { text, selected, direction } = p;

  return (
    <div className="flex flex-row items-center gap-xxs">
      <Typography.Text
        className={twMerge('text-base', selected && 'text-primary')}
      >
        {text}
      </Typography.Text>
      {direction ? (
        <Fragment>
          {direction === 'down' ? (
            <CaretDownOutlined
              className={twMerge(selected && 'text-primary')}
            />
          ) : (
            <CaretUpOutlined className={twMerge(selected && 'text-primary')} />
          )}
        </Fragment>
      ) : null}
    </div>
  );
};
