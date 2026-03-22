import {
  Alert,
  AutoComplete,
  Cascader,
  Condition,
  Flex,
  LoadingOutlined,
  Modal,
  msgError,
  msgWarn,
  Select,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import {
  useState,
  Fragment,
  type RefObject,
  type ReactNode,
  useCallback,
} from 'react';
import useStyles from '../../styles';
import { useRequest } from 'ahooks';
import {
  platformCategoryList,
  platformCategorySearch,
  type PlatformCategoryItem,
} from '@slt/services';
import type { PlatformTypeEnum } from '@slt/utils';
import { net } from '@slt/net';
import { GoodsCategoryDisplay } from './GoodsCategoryDisplay';
import { debounce } from 'lodash-es';
import RecentlyUsedCategory from '../RecentlyUsedCategory';

const { Option } = Select;

interface Option {
  value?: string | number | null;
  label: React.ReactNode;
  children?: Option[];
  isLeaf?: boolean;
}

const highlightKeyword = (
  value: string,
  keyword: string,
): React.ReactNode[] => {
  if (!keyword.trim()) {
    return [value];
  }

  const parts = value.split(new RegExp(`(${keyword})`, 'gi'));

  return parts.map((part, index) => {
    const isKeyword = part.toLowerCase() === keyword.toLowerCase();
    return isKeyword ? (
      <span key={index} className="text-error">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    );
  });
};

const renderLabel = (
  option: PlatformCategoryItem[],
  data: PlatformCategoryItem[][],
  searchValue?: string,
) => {
  return highlightKeyword(
    data
      .find((item) => item.at(-1)?.categoryId === option.at(-1)?.categoryId)
      ?.map((item) => item.categoryName)
      .join('>') || '',
    searchValue ?? '',
  );
};

/**
 * 商品类目弹窗
 *
 */
export interface PlatformGoodsCategoriesProps {
  platformType: PlatformTypeEnum;
  modalRef?: RefObject<ModalRef>;
  placeholder?: string;
  displayExtra?: (value: Array<{ value: string; label: string }>) => ReactNode;
  value?: Array<{ value: string; label: string }>;
  onChange?: (value?: Array<{ value: string; label: string }>) => void;
  onValueChange?: (categoryLeafId: string) => void;
  categories: Record<string, { categoryName: string; categoryId: string }[][]>;
  setCategories?: (
    categories: Record<
      string,
      { categoryName: string; categoryId: string }[][]
    >,
  ) => void;
}

export const PlatformGoodsCategories = (
  props: PlatformGoodsCategoriesProps,
) => {
  const {
    categories,
    setCategories,
    placeholder = '请输入类目关键词',
    platformType,
    value,
    displayExtra,
    modalRef,
    onChange,
    onValueChange,
  } = props;

  const [cascaderValue, setCascaderValue] = useState<
    Array<{ value: string; label: string; isLeaf: boolean }>
  >([]);
  const [selectOptions, setSelectOptions] = useState<PlatformCategoryItem[][]>(
    [],
  );
  const [options, setOptions] = useState<Option[]>([]);
  const [searchValue, setSearchValue] = useState('');

  const { styles, cx } = useStyles();

  const { loading: searchLoading, runAsync: runSearchAsync } = useRequest(
    (keyword: string) =>
      net.fetch(
        platformCategorySearch({
          platformType,
          platformCategoryName: keyword,
        }),
      ),
    {
      manual: true,
    },
  );

  const runAsync = useCallback(
    (platformCategoryId?: string) =>
      net.fetch(
        platformCategoryList({
          platformType,
          parentCategoryId: platformCategoryId ?? '',
        }),
      ),
    [platformType],
  );

  const handleSearch = (newValue: string) => {
    setSearchValue(newValue);

    void debounce(async () => {
      if (newValue) {
        const { data } = await runSearchAsync(newValue);

        setSelectOptions(data?.map((item) => item.categories ?? []) ?? []);
      }
    }, 500)();
  };

  // 选择搜索结果
  const handleSelect = (value: string) => {
    const targetOption = selectOptions.find(
      (item) => item.at(-1)?.categoryId === value,
    );

    const cascaderValue =
      targetOption?.map((item) => ({
        value: item.categoryId,
        label: item.categoryName,
        isLeaf: item.leaf,
      })) ?? [];

    setCascaderValue(cascaderValue);
    void requestDataByCategoryList(cascaderValue);
  };

  const loadData = (selectedOptions: Option[]) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];

    if (targetOption.children?.length) {
      return;
    }

    void runAsync(targetOption.value as string).then(({ data }) => {
      if (data?.length) {
        targetOption.children = data.map((item) => ({
          label: item.categoryName,
          value: item.categoryId,
          isLeaf: item.leaf,
        }));
      } else {
        targetOption.isLeaf = true;
      }

      setOptions([...options]);
    });
  };

  const requestDataByCategoryList = async (
    categoryList: Array<{ value: string; label: string }>,
    isTop?: boolean,
  ) => {
    const categoryIds = categoryList.map((item) => item.value);

    const promises: Array<Promise<PlatformCategoryItem[]>> = [];

    if (isTop) {
      promises.push(runAsync().then((res) => res.data ?? []));
    }

    let currentOptions: Option[] = options;

    for (const categoryId of categoryIds) {
      const targetOption = currentOptions.find(
        (item) => item.value === categoryId,
      );

      if (!targetOption?.children && !targetOption?.isLeaf) {
        promises.push(runAsync(categoryId).then((res) => res.data ?? []));
      } else if (targetOption?.children) {
        currentOptions = targetOption.children;
      }
    }

    const results = await Promise.all(promises);

    results.forEach((result, index) => {
      if (isTop && index === 0) {
        currentOptions.push(
          ...result.map((item) => ({
            label: item.categoryName,
            value: item.categoryId,
            isLeaf: item.leaf,
          })),
        );

        return;
      }

      const currentParentCategoryId = result?.at?.(0)?.parentCategoryId;
      const targetOption = currentOptions.find(
        (item) => item.value === currentParentCategoryId,
      );

      if (targetOption) {
        targetOption.children = result.map((item) => ({
          label: item.categoryName,
          value: item.categoryId,
          isLeaf: item.leaf,
        }));

        if (targetOption.children) {
          currentOptions = targetOption.children;
        }
      }
    });

    setOptions([...options]);
  };

  const handleBeforeTrigger = () => {
    const cascaderValue =
      value?.map((item, index) => ({
        value: item.value,
        label: item.label,
        isLeaf: index === value.length - 1,
      })) ?? [];

    void requestDataByCategoryList(cascaderValue ?? [], options.length === 0);

    setCascaderValue(cascaderValue);

    return true;
  };

  const handleOk = (cb: () => void) => {
    if (!cascaderValue.length) {
      msgWarn('请选择商品类目');
      return;
    }

    if (!cascaderValue.at(-1)?.isLeaf) {
      msgError('请选择到最后一级类目');
      return;
    }

    if (cascaderValue.length) {
      cb();
      onChange?.(
        cascaderValue.map((item) => ({
          value: item.value,
          label: item.label,
        })),
      );

      const oldCategoryLeafId = value?.at(-1)?.value;
      const newCategoryLeafId = cascaderValue.at(-1)?.value;

      if (newCategoryLeafId && oldCategoryLeafId !== newCategoryLeafId) {
        // 如果新旧类目ID不一致，则触发 onValueChange
        onValueChange?.(newCategoryLeafId);
      }
    }
  };

  return (
    <Flex gap={4}>
      <GoodsCategoryDisplay value={value} extra={displayExtra} />
      <Modal
        type="edit"
        size="xxl"
        title="商品类目"
        trigger={
          <Typography.Link className="leading-8">
            {value?.length ? '修改分类' : '请选择商品类目'}
          </Typography.Link>
        }
        ref={modalRef}
        onBeforeTrigger={handleBeforeTrigger}
        onOk={handleOk}
      >
        <Condition
          visible={categories ? !!categories[platformType]?.length : false}
        >
          <RecentlyUsedCategory
            categories={categories}
            setCategories={setCategories}
            onCategorySelect={(
              category: {
                categoryName: string;
                categoryId: string;
              }[],
            ) => {
              const cascaderValue =
                category?.map((item, index) => ({
                  value: item.categoryId,
                  label: item.categoryName,
                  isLeaf: index === category.length - 1,
                })) ?? [];

              void requestDataByCategoryList(
                cascaderValue ?? [],
                options.length === 0,
              );

              setCascaderValue(cascaderValue);
            }}
            platformType={platformType}
          />
        </Condition>
        <Flex
          vertical
          gap={8}
          className={cx('h-[360px] w-full', styles.platformGoodsCategories)}
        >
          <Flex className="w-full">
            <AutoComplete
              className="w-full"
              showSearch
              placeholder={placeholder}
              suffixIcon={searchLoading ? <LoadingOutlined /> : null}
              filterOption={false}
              defaultActiveFirstOption={false}
              value={searchValue}
              notFoundContent="没有匹配的结果"
              options={selectOptions?.map((option) => ({
                value: option.at(-1)?.categoryId,
                label: renderLabel(option, selectOptions ?? [], searchValue),
              }))}
              onSearch={handleSearch}
              onSelect={handleSelect}
            />
          </Flex>
          <Flex flex={1} className="h-0 w-full">
            <Cascader.Panel
              className="h-full w-full"
              options={options}
              loadData={loadData}
              changeOnSelect
              value={cascaderValue.map((item) => item.value)}
              onChange={(_, values) => {
                setCascaderValue(
                  values.map((item) => ({
                    value: item.value as string,
                    label: item.label as string,
                    isLeaf: item.isLeaf as boolean,
                  })),
                );
              }}
            />
          </Flex>
          {value?.length ? (
            <Alert
              className="border-none"
              message={`已选类目：${value.map((item) => item.label).join('>')}`}
              type="warning"
            />
          ) : null}
        </Flex>
      </Modal>
    </Flex>
  );
};
