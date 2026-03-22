import { Cascader, DownOutlined, Flex, Tag } from '@slt/base-ui';
import type { CategorySpuQueryTreeDTO } from '@slt/services';
import { isNil } from 'lodash-es';
import { Fragment, useCallback, type ReactElement } from 'react';
import type { GoodsCategoryPresetProps } from './GoodsCategoryPreset.type';

/**
 * @description 选品市场条件筛选 - 商品类目
 * @author anye
 * @date 2024-12-02
 */
export const GoodsCategoryPreset = (props: GoodsCategoryPresetProps) => {
  const { value, onChange, bookCategoryData, selectedCategories } = props;

  const renderTag = useCallback(
    (data: CategorySpuQueryTreeDTO | null) => {
      const { key, title, children } = data ?? { key: '-1', title: '全部' };

      const isDefault = isNil(data);

      let checked = false;
      if (isDefault && !selectedCategories?.length) {
        checked = true;
      } else {
        checked = selectedCategories?.[0].key === key;
      }

      const tagContent: ReactElement = (
        <Tag.CheckableTag
          key={key}
          checked={checked}
          onClick={() => {
            /* 选择父级 */
            onChange?.(!isDefault ? [data] : undefined);
          }}
        >
          {checked && !isNil(value)
            ? value.map((r) => r.title).join(' / ')
            : title}
          {children?.length ? <DownOutlined className="ml-xxs" /> : null}
        </Tag.CheckableTag>
      );

      return (
        <Fragment key={key}>
          {!isDefault && children?.length ? (
            <Cascader
              options={children}
              fieldNames={{ label: 'title', value: 'key' }}
              changeOnSelect
              value={value?.map((r) => r.key)}
              onChange={(_, selected) => {
                /* 选择子级 */
                onChange?.([data, ...selected]);
              }}
            >
              {tagContent}
            </Cascader>
          ) : (
            tagContent
          )}
        </Fragment>
      );
    },
    [onChange, selectedCategories, value],
  );

  return (
    <Flex wrap className="gap-x-base gap-y-xs">
      {renderTag(null)}
      {bookCategoryData?.map((r) => {
        return renderTag(r);
      })}
    </Flex>
  );
};
