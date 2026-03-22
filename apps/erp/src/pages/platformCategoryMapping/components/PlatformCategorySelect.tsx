import React, {
  useState,
  useEffect,
  useCallback,
  Fragment,
  useRef,
} from 'react';

import {
  AutoComplete,
  Button,
  Cascader,
  Flex,
  LoadingOutlined,
  msgError,
  msgWarn,
  Select,
  Tooltip,
} from '@slt/base-ui';

import { net } from '@slt/net';
import {
  platformCategoryList,
  platformCategorySearch,
  type PlatformCategoryItem,
} from '@slt/services';
import { useRequest } from 'ahooks';

import { debounce } from 'lodash-es';

interface Option {
  value: string;
  label: string;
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

const CascaderWithSearch: React.FC<{
  platformType: number;
  onChange?: (
    value?: Array<{ value: string; label: string }> | undefined,
  ) => void;
}> = ({ platformType, onChange, value }) => {
  const [options, setOptions] = useState<Option[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState<
    Array<{ value: string; label: string; isLeaf: boolean }>
  >([]);
  const [cascaderValue, setCascaderValue] = useState<
    Array<{ value: string; label: string; isLeaf: boolean }>
  >([]);

  const [searchKeyword, setSearchKeyword] = useState('');

  const [selectOptions, setSelectOptions] = useState<PlatformCategoryItem[][]>(
    [],
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const requestDataByCategoryList = useCallback(
    async (
      categoryList: Array<{ value: string; label: string }>,
      isTop?: boolean,
    ) => {
      const categoryIds = categoryList.map((item) => item.value);

      const promises: Array<Promise<any>> = [];

      if (isTop) {
        promises.push(runAsync().then(({ data }) => data));
      }

      let currentOptions: Option[] = options;

      for (const categoryId of categoryIds) {
        const targetOption = currentOptions.find(
          (item) => item.value === categoryId,
        );

        if (!targetOption?.children && !targetOption?.isLeaf) {
          promises.push(runAsync(categoryId).then(({ data }) => data));
        } else if (targetOption?.children) {
          currentOptions = targetOption.children;
        }
      }

      const results = await Promise.all(promises);

      results.forEach((result, index) => {
        if (isTop && index === 0) {
          currentOptions.push(
            ...result.map((item: any) => ({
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
          targetOption.children = result.map((item: any) => ({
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
    },
    [options, runAsync],
  );

  useEffect(() => {
    requestDataByCategoryList(cascaderValue ?? [], options.length === 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platformType]);

  useEffect(() => {
    if (!dropdownOpen && !value) {
      return;
    }

    const findPath = (
      options: Option[],
      targetValue: string,
    ): Array<{ value: string; label: string }> | null => {
      const queue: {
        option: Option;
        path: Array<{ value: string; label: string }>;
      }[] = [];

      options.forEach((option) => {
        queue.push({
          option,
          path: [{ value: option.value, label: option.label }],
        });
      });

      while (queue.length > 0) {
        const current = queue.shift();
        if (!current) {
          continue;
        }

        const { option, path } = current;
        if (option.value === targetValue) {
          return path;
        }

        if (option.children && option.children.length > 0) {
          option.children.forEach((child) => {
            queue.push({
              option: child,
              path: [...path, { value: child.value, label: child.label }],
            });
          });
        }
      }

      return null;
    };

    const path = findPath(options, value);

    if (path) {
      const cascaderValue = path.map((item, index) => ({
        value: item.value,
        label: item.label,
        isLeaf: index === path.length - 1,
      }));

      setCascaderValue(cascaderValue);
      setSelectedValue(
        cascaderValue.map((item) => ({
          value: item.value,
          label: item.label,
          isLeaf: item.isLeaf,
        })),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropdownOpen, value]);

  // 加载子级数据
  const loadData = async (selectedOptions: Option[]) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];

    if (targetOption.children?.length) {
      return;
    }

    runAsync(targetOption.value as string).then(({ data }) => {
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

  const handleSearch = (newValue: string) => {
    setSearchKeyword(newValue);

    debounce(async () => {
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
    requestDataByCategoryList(cascaderValue);
  };

  const handleOk = useCallback(() => {
    if (!cascaderValue.length) {
      msgWarn('请选择商品类目');
      return;
    }

    if (!cascaderValue.at(-1)?.isLeaf) {
      msgError('请选择到最后一级类目');
      return;
    }

    if (cascaderValue.length) {
      setSelectedValue(cascaderValue);

      onChange?.(cascaderValue.at(-1)?.value);
      setDropdownOpen(false);
    }
  }, [cascaderValue, onChange]);

  const dropdownRender = (menu: React.ReactNode) => (
    <>
      <AutoComplete
        getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
        className="mb-[5px]"
        showSearch
        placeholder="请输入类目关键词"
        suffixIcon={searchLoading ? <LoadingOutlined /> : null}
        filterOption={false}
        defaultActiveFirstOption={false}
        value={searchKeyword}
        notFoundContent="没有匹配的结果"
        options={selectOptions?.map((option) => ({
          value: option.at(-1)?.categoryId,
          label: renderLabel(option, selectOptions ?? [], searchKeyword),
        }))}
        onSearch={handleSearch}
        onSelect={handleSelect}
      />

      <Cascader.Panel
        className="h-[300px] w-full"
        options={options}
        loadData={loadData}
        value={cascaderValue.map((item) => item.value)}
        changeOnSelect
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

      <Flex gap={8} justify="flex-end" className="pt-[5px]">
        <Button onClick={() => setDropdownOpen(false)}>取消</Button>
        <Button onClick={() => handleOk()} type="primary">
          确定
        </Button>
      </Flex>
    </>
  );

  const handleDropdownVisibleChange = useCallback((visible: boolean) => {
    setDropdownOpen(visible);
  }, []);

  const labelRender = () => {
    if (selectedValue?.length) {
      const labelText = selectedValue.map((item) => item.label).join(' > ');

      return <Tooltip title={labelText}>{labelText}</Tooltip>;
    }

    return <></>;
  };

  const handleClear = () => {
    setSelectedValue([]);
    setCascaderValue([]);
    onChange?.(undefined);
  };

  return (
    <div ref={dropdownRef}>
      <Select
        allowClear
        dropdownStyle={{ width: 750 }}
        open={dropdownOpen}
        value={selectedValue}
        onDropdownVisibleChange={handleDropdownVisibleChange}
        dropdownRender={dropdownRender}
        labelRender={labelRender}
        onClear={handleClear}
      />
    </div>
  );
};

export default CascaderWithSearch;
