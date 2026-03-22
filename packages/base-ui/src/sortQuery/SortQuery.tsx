import { PLACEHOLDER } from '@slt/utils';
import { useMount } from 'ahooks';
import { clsx } from 'clsx';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import { FirstOption } from './FirstOption';
import { SortQueryItem } from './SortQueryItem';
import type {
  SortQueryOptionType,
  SortQueryProps,
  SortQueryRef,
  SortQueryValue,
} from './types';
import { getSubOptionFieldAndOrder } from './utils';

/**
 * 统一排序查询组件
 * - 可单次点击排序，或切换高低排序
 * - 首位按扭可配置下拉菜单，收纳低频选项
 * @author anye
 * @date 2024-02-19
 */
export const SortQuery = forwardRef<SortQueryRef, SortQueryProps>(
  (props, ref) => {
    const {
      options,
      className,
      defaultActive,
      isLoading,
      firstOption = 'default',
      defaultOptionText = '综合排序',
      onChange,
    } = props;

    const [sortValue, setSortValue] = useState<SortQueryValue>();

    const onSortValueChange = useCallback(
      (params: { value: SortQueryValue; type?: SortQueryOptionType }) => {
        const { value, type } = params;

        if (isLoading) {
          return;
        }

        setSortValue((prev) => {
          let newValue: SortQueryValue = { field: value.field || PLACEHOLDER };

          if (value.order) {
            newValue = { ...newValue, order: value.order };
          } else if (type === 'switch') {
            /* 切换类型 */

            if (prev?.field === value.field) {
              /* 自身切换 */

              newValue = {
                ...prev,
                order: prev.order === 'ascend' ? 'descend' : 'ascend',
              };
            } else {
              /* 切换到新的选项，默认降序 */

              newValue = { ...newValue, order: 'descend' };
            }
          }

          onChange(newValue);

          return newValue;
        });
      },
      [isLoading, onChange],
    );

    /** 下拉框内的选项 */
    const onSubOptionChange = useCallback(
      (value: string) => {
        if (!value) {
          onSortValueChange({ value: { field: PLACEHOLDER }, type: 'once' });
        } else {
          const newValue = getSubOptionFieldAndOrder(value);
          if (Array.isArray(newValue)) {
            onSortValueChange({
              value: { field: newValue[0], order: newValue[1] },
            });
          } else {
            onSortValueChange({ value: { field: newValue }, type: 'once' });
          }
        }
      },
      [onSortValueChange],
    );

    const handleInit = useCallback(() => {
      if (defaultActive?.field) {
        const type = options.find((r) => r.field === defaultActive.field)?.type;
        if (type === 'switch' && !defaultActive.order) {
          /* 切换类型的按扭，未初始化顺序，则无效 */
          return;
        }

        onSortValueChange({
          value: { field: defaultActive.field },
          type,
        });
      } else {
        onSortValueChange({ value: { field: PLACEHOLDER } });
      }
    }, [defaultActive, onSortValueChange, options]);

    useMount(() => {
      handleInit();
    });

    useImperativeHandle(ref, () => ({ reset: handleInit }));

    return (
      <div className={clsx('flex flex-row items-center gap-base', className)}>
        {firstOption ? (
          <FirstOption
            firstOption={firstOption}
            sortValue={sortValue}
            defaultOptionText={defaultOptionText}
            onSubOptionChange={onSubOptionChange}
          />
        ) : null}
        {options.map((r) => {
          return (
            <SortQueryItem
              key={r.field}
              record={r}
              sortValue={sortValue}
              onSortValueChange={onSortValueChange}
            />
          );
        })}
      </div>
    );
  },
);
