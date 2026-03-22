import {
  CloseCircleOutlined,
  Divider,
  findTreePathByValue,
  Flex,
  Form,
  FullSpin,
  Tag,
  Typography,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  bossGoodsCategoryQueryTree,
  OfficialGoodsType,
  type CategorySpuQueryTreeDTO,
} from '@slt/services';
import { useDebounceFn, useDeepCompareEffect } from 'ahooks';
import { clsx } from 'clsx';
import { isNil } from 'lodash-es';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { defaultGoodsCategoryField } from './constants';
import {
  MarketQueryContextProvider,
  type MarketQueryContext,
} from './contexts';
import type {
  MarketQueryPreset,
  MarketQueryProps,
  MarketQueryRef,
  MarketQuerySelectedValue,
} from './MarketQuery.type';
import { MarketQueryCheckable } from './MarketQueryCheckable';
import { MarketQueryPopover } from './MarketQueryPopover';
import type { MarketQueryPopoverItem } from './MarketQueryPopover.type';
import { MarketQuerySelected } from './MarketQuerySelected';
import type { MarketQuerySelectedProps } from './MarketQuerySelected.type';
import { GoodsCategoryPreset } from './presets/GoodsCategoryPreset';
import { useStyles } from './styles';

/**
 * @description 选品市场条件筛选
 * @author anye
 * @date 2024-11-28
 */
export const MarketQuery = forwardRef<MarketQueryRef, MarketQueryProps>(
  (props, ref) => {
    const {
      list,
      presets,
      showSearchResult = true,
      goodsCategoryField = defaultGoodsCategoryField,
      initialValue,
      tagSmallFont = false,
      onChange,
      onSelect,
    } = props;

    const [selectedData, setSelectedData] = useState<MarketQuerySelectedValue>(
      {},
    );

    const firstEchoRef = useRef(true);
    const intereactRef = useRef(false);

    const { styles } = useStyles();
    const form = Form.useFormInstance();
    const selectedCategories = Form.useWatch(goodsCategoryField, form) as
      | Array<CategorySpuQueryTreeDTO>
      | undefined;

    const { data: bookCategoryData, isLoading: bookCategoryDataLoading } =
      useQuery<Array<CategorySpuQueryTreeDTO>>(
        bossGoodsCategoryQueryTree({
          goodsTypeId: OfficialGoodsType['图书'],
          searchInputTree: true,
          tenantType: 1,
        }),
        {
          queryOptions: {
            enabled: !!presets?.includes('商品类目'),
          },
        },
      );

    const contextValue = useMemo((): MarketQueryContext => {
      return { intereactRef, selectedData, setSelectedData };
    }, [selectedData]);

    /** 回显选项 */
    const echoData = useCallback(
      (values: MarketQuerySelectedValue) => {
        const lastCategory = values[goodsCategoryField]?.at(-1);
        const categories =
          lastCategory && bookCategoryData?.length
            ? findTreePathByValue({
                targetValue: lastCategory,
                options: bookCategoryData,
                fieldNames: { label: 'title', value: 'key' },
              })
            : undefined;

        form.setFieldsValue({
          ...values,
          [goodsCategoryField]: categories,
        });
      },
      [bookCategoryData, form, goodsCategoryField],
    );

    const resetFields = useCallback(() => {
      const defaultListFields = list
        .filter((r) => r.type === 'default')
        .map((r) => r.name);
      const popoverListFields = list
        .filter((r) => r.type === 'popover')
        .map((r) => r.items.map((s) => s.name))
        .flat();
      form.resetFields([
        goodsCategoryField,
        ...defaultListFields,
        ...popoverListFields,
      ]);

      if (intereactRef.current) {
        onSelect?.({});
        intereactRef.current = false;
      }
    }, [form, goodsCategoryField, list, onSelect]);

    const loading = useMemo(() => {
      return bookCategoryDataLoading;
    }, [bookCategoryDataLoading]);

    const uniquePresets = useMemo((): Array<MarketQueryPreset> => {
      return Array.from(new Set(presets));
    }, [presets]);

    const queryTagWrapClass = useMemo(
      () => (tagSmallFont ? '' : styles.baseTagFont),
      [tagSmallFont, styles.baseTagFont],
    );

    const presetsContent = useMemo((): ReactNode => {
      if (!uniquePresets?.length) {
        return null;
      }

      return uniquePresets.map((type) => {
        switch (type) {
          case '商品类目': {
            return (
              <Form.Item
                className={clsx(styles.checkableTag, queryTagWrapClass, 'mb-0')}
                name={goodsCategoryField}
                label="商品类目"
                key="goodsCategoryField"
              >
                <GoodsCategoryPreset
                  bookCategoryData={bookCategoryData}
                  selectedCategories={selectedCategories}
                  onChange={() => {
                    intereactRef.current = true;
                  }}
                />
              </Form.Item>
            );
          }
        }
      });
    }, [
      bookCategoryData,
      goodsCategoryField,
      selectedCategories,
      uniquePresets,
      styles.checkableTag,
      queryTagWrapClass,
    ]);

    const renderPopoverItems = useCallback(
      (
        options: Array<MarketQueryPopoverItem> | undefined,
        label: string,
      ): ReactNode => {
        if (!options?.length) {
          return null;
        }

        return (
          <Form.Item
            className={clsx('mb-0', styles.checkableTag)}
            label={label}
            key={label}
          >
            <Flex vertical={false} gap={8} wrap>
              {options.map((r, index) => {
                return (
                  <Form.Item
                    className={clsx(
                      styles.checkableTag,
                      queryTagWrapClass,
                      'mb-0',
                    )}
                    key={`${r.name}_${index}`}
                    name={r.name}
                  >
                    <MarketQueryPopover
                      item={r}
                      onChange={() => {
                        intereactRef.current = true;
                      }}
                    />
                  </Form.Item>
                );
              })}
            </Flex>
          </Form.Item>
        );
      },
      [styles.checkableTag, queryTagWrapClass],
    );

    const selectedGoodsCategoryContent = useMemo((): ReactNode => {
      const categoryData = selectedCategories?.filter((r) => Number(r.key) > 0);
      const key = categoryData?.map((r) => r.key).join('_');
      const name = categoryData?.map((r) => r.title).join(' / ');

      return categoryData?.length ? (
        <Tag
          key={key}
          className="m-0 inline-flex"
          color="blue"
          closable
          onClose={(e) => {
            e.preventDefault();
            form.setFieldValue(goodsCategoryField, undefined);
          }}
        >
          商品类目：{name}
        </Tag>
      ) : null;
    }, [form, goodsCategoryField, selectedCategories]);

    const selectedListContent = useMemo(() => {
      const dataSource = list
        .map((r): Array<MarketQuerySelectedProps> => {
          switch (r.type) {
            case 'default': {
              return [
                {
                  type: 'default',
                  title: r.label,
                  items: r.items,
                  defaultLabel: r.defaultLabel,
                  name: r.name,
                },
              ];
            }
            case 'popover': {
              return r.items.map((s) => {
                return {
                  type: 'popover',
                  title: s.label,
                  items: r.items,
                  defaultLabel: s.defaultLabel,
                  name: s.name,
                };
              });
            }
          }
        })
        .flat();

      return dataSource.map((r, index) => {
        return <MarketQuerySelected {...r} key={`${r.name}_${index}`} />;
      });
    }, [list]);

    const { run: debouncedOnChange } = useDebounceFn(
      (value: MarketQuerySelectedValue) => {
        onChange?.(value);
      },
      {
        /** 回显数据时防抖 */
        wait: 300,
      },
    );

    useEffect(() => {
      const categoryData = selectedCategories
        ?.filter((r) => Number(r.key) > 0)
        .map((r) => r.key);

      const newVals: MarketQuerySelectedValue = {
        ...(categoryData?.length ? { [goodsCategoryField]: categoryData } : {}),
        ...selectedData,
      };

      debouncedOnChange(newVals);

      if (intereactRef.current) {
        onSelect?.(newVals);
        intereactRef.current = false;
      }
    }, [
      debouncedOnChange,
      goodsCategoryField,
      onSelect,
      selectedCategories,
      selectedData,
    ]);

    useDeepCompareEffect(() => {
      /* 已回显过 */
      if (!firstEchoRef.current) {
        return;
      }

      /* 无初始值不回显 */
      if (!initialValue) {
        return;
      }

      /* 商品类目未初始化好时，不回显 */
      if (!!presets?.includes('商品类目') && isNil(bookCategoryData)) {
        return;
      }

      echoData(initialValue);

      firstEchoRef.current = true;
    }, [initialValue, bookCategoryData]);

    useImperativeHandle(ref, () => ({ resetFields }));

    return (
      <MarketQueryContextProvider value={contextValue}>
        <div className={clsx('relative', styles.container)}>
          <div style={{ display: showSearchResult ? 'block' : 'none' }}>
            <Flex vertical={false} align="start">
              <Typography.Text className="mr-xxs shrink-0 leading-6">
                已选条件
              </Typography.Text>

              <Flex
                vertical={false}
                align="center"
                gap={8}
                wrap
                className={styles.selected_conditions}
              >
                {selectedGoodsCategoryContent}

                {selectedListContent}

                <Tag
                  className="m-0 cursor-pointer select-none"
                  color="default"
                  onClick={() => {
                    intereactRef.current = true;
                    resetFields();
                  }}
                >
                  <CloseCircleOutlined className="text-text-secondary" />
                  <Typography.Text className="text-text-secondary">
                    清空所有筛选条件
                  </Typography.Text>
                </Tag>
              </Flex>
            </Flex>

            <Divider type="horizontal" />
          </div>
          {presetsContent}
          {list.map((r) => {
            switch (r.type) {
              case 'default': {
                return (
                  <Form.Item
                    className={clsx(
                      'mb-0',
                      styles.checkableTag,
                      queryTagWrapClass,
                    )}
                    key={r.name}
                    label={r.label}
                    name={r.name}
                    initialValue={r.initialValue}
                  >
                    <MarketQueryCheckable
                      items={r.items}
                      defaultLabel={r.defaultLabel}
                      mode={r.mode}
                      renderOption={r.renderOption}
                      onChange={() => {
                        intereactRef.current = true;
                      }}
                    />
                  </Form.Item>
                );
              }
              case 'popover': {
                return renderPopoverItems(r.items, r.label);
              }
            }
          })}
          <FullSpin spinning={loading} />
        </div>
      </MarketQueryContextProvider>
    );
  },
);
