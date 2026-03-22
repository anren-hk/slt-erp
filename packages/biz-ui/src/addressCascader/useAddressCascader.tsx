import type { CascaderProps, DefaultOptionType } from '@slt/base-ui';
import { net } from '@slt/net';
import type { GetAddressDetail, TreeDataDTO } from '@slt/services';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AddressCascaderProps } from './types';

const defaultFieldNames = { label: 'title', value: 'key' };

export const useAddressCascader = (props: AddressCascaderProps) => {
  const {
    removeTopNode = true,
    labelInValue = true,
    fieldNames = defaultFieldNames,
    value: originValue = [],
    maxLevel,
    onChange,
    ...rest
  } = props;
  const [selectedValue, setSelectedValue] = useState<
    string[] | number[] | undefined
  >([]);
  const [options, setOptions] = useState<DefaultOptionType[]>([]);
  const flag = useRef(true);

  const { label = 'title', value = 'key' } = fieldNames || {};

  const initSelectedValue = useCallback(() => {
    let newValue = originValue;
    if (labelInValue) {
      newValue = originValue?.map((item: any) => item?.value);
    }

    setSelectedValue(newValue as string[] | number[]);
  }, [labelInValue, originValue]);

  useEffect(() => {
    if (originValue?.length) {
      initSelectedValue();

      if (flag.current && !options?.length) {
        flag.current = false;
        handleEchoOptions();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originValue]);

  const formatTreeData = useCallback(
    (list: DefaultOptionType[], currentLevel = 1) => {
      return list?.map((item) => {
        const newItem = { ...item };
        newItem.level = currentLevel;
        if (maxLevel && currentLevel >= maxLevel) {
          newItem.isLeaf = true;
          newItem.children = undefined;
        } else {
          newItem.isLeaf = item.leaf;
          if (item.children) {
            newItem.children = formatTreeData(
              newItem.children || [],
              currentLevel + 1,
            );
          }
        }
        return newItem;
      });
    },
    [maxLevel],
  );

  const getTreeData = useCallback(
    async (nodeId?: string, targetOption?: DefaultOptionType) => {
      const res = await net.fetch<TreeDataDTO[]>({
        url: '/tms/address/tree/data',
        data: { nodeId, removeTopNode },
      });
      const { data = [] } = res;
      if (nodeId && targetOption) {
        const currentLevel = targetOption.level || 1;
        const list = formatTreeData(data, currentLevel + 1);
        targetOption.loading = false;
        targetOption.children = list;
        targetOption.isLeaf =
          (maxLevel && currentLevel >= maxLevel) || !list?.length;
        setOptions([...options]);
      } else {
        const list = formatTreeData(data, 1);
        setOptions(list);
      }
    },
    [formatTreeData, options, removeTopNode, maxLevel],
  );

  const onLoadData = useCallback(
    (selectedOptions: DefaultOptionType[]) => {
      const targetOption = selectedOptions[
        selectedOptions.length - 1
      ] as TreeDataDTO;

      if (maxLevel && selectedOptions.length >= maxLevel) {
        targetOption.isLeaf = true;
        setOptions([...options]);
        return;
      }

      targetOption.loading = true;
      if (!targetOption?.children) {
        getTreeData(targetOption?.key, targetOption);
      }
    },
    [getTreeData, maxLevel, options],
  );

  /**回显下拉数据源 */
  const handleEchoOptions = useCallback(
    async (manualTriggerEchoValue?: (string | number | null)[]) => {
      const lastItem = manualTriggerEchoValue
        ? (manualTriggerEchoValue?.[manualTriggerEchoValue?.length - 1] as any)
        : (originValue?.[originValue?.length - 1] as any);
      const nodeId = labelInValue ? lastItem?.value : lastItem;

      if (nodeId) {
        const res = await net.fetch<GetAddressDetail>({
          url: '/tms/address/get',
          data: { nodeId, removeTopNode },
        });
        if (res.data) {
          const { cascadeNodeList, treeVOList = [] } = res.data;
          if (treeVOList?.length) {
            const list = formatTreeData(treeVOList);
            setOptions(list);
          }
          if (cascadeNodeList?.length) {
            const selectedIds = cascadeNodeList?.map((item) => item.value);
            if (labelInValue) {
              onChange?.(cascadeNodeList);
            } else {
              onChange?.(selectedIds);
            }

            setSelectedValue(selectedIds);
          }
        }
      }
    },
    [formatTreeData, labelInValue, onChange, originValue, removeTopNode],
  );

  const onManualTriggerEcho = useCallback(
    (value: (string | number | null)[]) => {
      if (value?.length) {
        let newValue = value;
        if (labelInValue) {
          newValue = originValue?.map((item: any) => item?.value);
        }

        setSelectedValue(newValue as string[] | number[]);
        handleEchoOptions(value);
      } else {
        onChange?.(undefined);
        setSelectedValue(undefined);
      }
    },
    [labelInValue, handleEchoOptions, onChange, originValue],
  );

  const onCascaderChange: CascaderProps<DefaultOptionType>['onChange'] = (
    selectedValue,
    selectedOptions,
  ) => {
    const val = selectedValue as string[] | number[];
    if (labelInValue) {
      const selectedList = (selectedOptions ?? []).map((item) => {
        return {
          label: item?.[label],
          value: item?.[value],
        };
      });
      onChange?.(selectedList);
    } else {
      onChange?.(val);
    }

    setSelectedValue(val);
  };

  const onDropdownVisibleChange = (value: boolean) => {
    if (value && !options.length) {
      getTreeData();
    }
  };

  return {
    options,
    selectedValue,
    fieldNames,
    onLoadData,
    onCascaderChange,
    onManualTriggerEcho,
    onDropdownVisibleChange,
    ...rest,
  };
};
