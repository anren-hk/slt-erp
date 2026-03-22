import { Flex, Tag } from '@slt/base-ui';
import { isNil } from 'lodash-es';
import { Fragment, useCallback, useMemo } from 'react';
import type { MarketQueryCheckableProps } from './MarketQueryCheckable.type';
import type { RawValue } from '@slt/utils';

import { useStyles } from './styles';

/**
 * @description 选品市场条件筛选 - 单个表单项
 * @author anye
 * @date 2024-11-28
 */
export const MarketQueryCheckable = (props: MarketQueryCheckableProps) => {
  const {
    value: pValue,
    items,
    defaultLabel,
    mode = 'multiple',
    renderOption,
    onChange,
  } = props;

  const { styles } = useStyles();

  /** 选中的数据 */
  const selectedTags = useMemo((): Array<RawValue> | undefined => {
    switch (mode) {
      case 'single': {
        const firstVal = pValue?.[0];
        return firstVal ? [firstVal] : undefined;
      }
      case 'multiple': {
        return pValue;
      }
    }
  }, [mode, pValue]);

  /** 是否选中默认选项 */
  const isDefault = useMemo(() => {
    return !selectedTags?.length;
  }, [selectedTags?.length]);

  /** 选中 */
  const handleCheck = useCallback(
    (tagValue: RawValue | undefined) => {
      if (isNil(tagValue)) {
        /* 选择了默认选项，需取消勾选其他选项 */
        onChange?.(undefined);
        return;
      } else {
        switch (mode) {
          case 'single': {
            onChange?.([tagValue]);
            break;
          }
          case 'multiple': {
            const newVals = Array.from(
              new Set([...(selectedTags ?? []), tagValue]),
            ).filter((val) => !isNil(val));
            onChange?.(newVals);
            break;
          }
        }
      }
    },
    [mode, onChange, selectedTags],
  );

  /** 反选 */
  const handleUncheck = useCallback(
    (tagValue: RawValue, canUncheck = true) => {
      if (!canUncheck) {
        return;
      } else if (
        selectedTags &&
        selectedTags.length <= 1 &&
        !isNil(defaultLabel)
      ) {
        /* 此时已经是最后一个选项，且设置了默认选项的情况下，fallback到默认选项 */
        onChange?.(undefined);
        return;
      }

      let newVals: Array<RawValue> | undefined;

      switch (mode) {
        case 'single': {
          onChange?.(undefined);
          break;
        }
        case 'multiple': {
          newVals = selectedTags?.filter((value) => value !== tagValue);
          onChange?.(newVals);
          break;
        }
      }
    },
    [defaultLabel, mode, onChange, selectedTags],
  );

  /** 是否选中 */
  const isChecked = useCallback(
    (tagValue: RawValue) => {
      return !!selectedTags?.find((val) => val === tagValue);
    },
    [selectedTags],
  );

  const tagsContent = useMemo(() => {
    return (
      <Fragment>
        {defaultLabel ? (
          <Tag.CheckableTag
            className="text-info-text"
            key={`default_${defaultLabel}`}
            checked={isDefault}
            onChange={(selected) => {
              if (selected) {
                handleCheck(undefined);
              }
            }}
          >
            {defaultLabel}
          </Tag.CheckableTag>
        ) : null}

        {items?.map((tag) => {
          const { value: tagValue } = tag;

          return (
            <Tag.CheckableTag
              key={tagValue}
              checked={isChecked(tagValue)}
              onChange={(selected) => {
                if (selected) {
                  handleCheck(tag.value);
                } else {
                  handleUncheck(tag.value, tag.canUncheck);
                }
              }}
            >
              {!isNil(renderOption) ? renderOption(tag) : tag.label}
            </Tag.CheckableTag>
          );
        })}
      </Fragment>
    );
  }, [
    defaultLabel,
    isDefault,
    items,
    handleCheck,
    isChecked,
    renderOption,
    handleUncheck,
  ]);

  return (
    <Flex className={styles.checkableTag} wrap gap={8}>
      {tagsContent}
    </Flex>
  );
};
