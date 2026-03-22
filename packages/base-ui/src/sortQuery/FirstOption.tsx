import { PLACEHOLDER } from '@slt/utils';
import type { DefaultOptionType } from 'antd/es/select';
import type { ReactNode } from 'react';
import { Fragment, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Typography } from '../typography/Typography';
import type { SortQueryProps, SortQueryValue } from './types';
import { getSubOptionValue, renderDropdownItemText } from './utils';
import { Select } from '../select/Select';

type Props = {
  firstOption: Exclude<SortQueryProps['firstOption'], false | undefined>;
  sortValue: SortQueryValue | undefined;
  defaultOptionText: string;
  onSubOptionChange: (value: string) => void;
};

/**
 * @description 统一排序查询组件 - 首位选项
 * @author anye
 * @date 2024-03-22
 */
export const FirstOption = (props: Props) => {
  const { firstOption, sortValue, defaultOptionText, onSubOptionChange } =
    props;
  const isDefault = !sortValue?.field || sortValue.field === PLACEHOLDER;

  const [selectOpen, setSelectOpen] = useState(false);

  /** 单独的默认按扭 */
  const plainOptionContent = useMemo((): ReactNode => {
    return (
      <Typography.Text
        className={twMerge(
          'cursor-pointer text-base',
          isDefault && '!text-primary',
        )}
        onClick={() => {
          onSubOptionChange(PLACEHOLDER);
        }}
      >
        {defaultOptionText}
      </Typography.Text>
    );
  }, [defaultOptionText, isDefault, onSubOptionChange]);

  /** 当前选中的数据字段 */
  const currentValue = useMemo((): string => {
    if (isDefault) {
      /* 默认值 */
      return PLACEHOLDER;
    } else {
      /* 检查是否带有排序 */
      return sortValue.order
        ? getSubOptionValue(sortValue.field, sortValue.order)
        : sortValue?.field;
    }
  }, [isDefault, sortValue?.field, sortValue?.order]);

  const optionContent = useMemo((): ReactNode => {
    if (firstOption === 'default') {
      return plainOptionContent;
    }

    const { subOptions, showDefault = true, trigger = 'click' } = firstOption;

    const options = subOptions.reduce(
      (acc: Array<DefaultOptionType>, cur) => {
        let item: Array<DefaultOptionType> = [];
        switch (cur.type) {
          case 'once': {
            item = [{ label: cur.text, value: cur.field }];
            break;
          }
          case 'switch': {
            const ascendValue = getSubOptionValue(cur.field, 'ascend');
            const descendValue = getSubOptionValue(cur.field, 'descend');
            item = [
              {
                label: renderDropdownItemText({
                  text: cur.text,
                  selected: `${currentValue}` === `${ascendValue}`,
                  direction: 'up',
                }),
                value: ascendValue,
              },
              {
                label: renderDropdownItemText({
                  text: cur.text,
                  selected: `${currentValue}` === `${descendValue}`,
                  direction: 'down',
                }),
                value: descendValue,
              },
            ];
            break;
          }
        }
        return acc.concat(item);
      },
      showDefault
        ? [
            {
              label: renderDropdownItemText({
                text: defaultOptionText,
                selected: `${currentValue}` === PLACEHOLDER,
              }),
              value: PLACEHOLDER,
            },
          ]
        : [],
    );

    const isSelectOption =
      options.findIndex((r) => `${r.value}` === `${currentValue}`) >= 0;
    const selectValue = isSelectOption ? currentValue : null;

    return (
      <Select
        value={selectValue}
        options={options}
        variant="borderless"
        dropdownStyle={{ width: 'initial' }}
        placeholder={
          <Typography.Text className="text-base text-text-quaternary">
            {defaultOptionText}
          </Typography.Text>
        }
        onChange={(value) => {
          onSubOptionChange(value);
        }}
        {...(trigger === 'hover'
          ? {
              open: selectOpen,
              onMouseEnter: () => {
                setSelectOpen(true);
              },
              onDropdownVisibleChange: (open) => {
                if (!open) {
                  setSelectOpen(false);
                }
              },
            }
          : {})}
      />
    );
  }, [
    currentValue,
    defaultOptionText,
    firstOption,
    onSubOptionChange,
    plainOptionContent,
    selectOpen,
  ]);

  return <Fragment>{optionContent}</Fragment>;
};
