import { useState, useRef, useCallback } from 'react';
import { cloneDeep } from 'lodash-es';
import { useLocalStorage } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { CustomSelectModalRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicShopPullDownShow,
  basicShopSearchInput,
  type BasicShopPullDownShowDTO,
  type BasicShopPullDownShowParams,
  type BasicShopSearchInputDTO,
  type BasicShopSearchInputParams,
  type PullDownPlatformShopDTO,
} from '@slt/services';
import { useGroupByLetter } from '@/hooks/useGroupByLetter';

export type Props = {
  className?: string;
  value?: { key: string; value: string }[] | string[];
  onChange?: (value?: { key: string; value: string }[]) => void;
};

export enum TabsTypeEnum {
  /**按字母 */
  'ByLetter' = '1',
  /**按平台 */
  'ByPlatform' = '2',
}

export const usePlatformShopTreeSelect = (props: Props) => {
  const { value, onChange } = props;
  const [shopList, setShopList] = useState<BasicShopSearchInputDTO[]>([]);
  const [shopTreeList, setShopTreeList] = useState<BasicShopPullDownShowDTO[]>(
    [],
  );
  const [activeKey, setActiveKey] = useState(TabsTypeEnum.ByLetter);
  const [selectedKeys, setSelectedKeys] = useState<
    { key: string; value: string }[]
  >([]);
  const [checkAll, setCheckAll] = useState(false);
  const [indeterminate, setIndeterminate] = useState(false);

  const customSelectModalRef = useRef<CustomSelectModalRef>(null);

  const { mutate: queryShopList, isMutating: isShopListLoading } =
    useMutation(basicShopSearchInput);
  const { mutate: queryShopTreeList, isMutating: isShopTreeListLoading } =
    useMutation(basicShopPullDownShow);

  const { groupedOptions } = useGroupByLetter<BasicShopSearchInputDTO>({
    options: shopList,
  });

  /**记录用户上次选择的activeKey */
  const {
    value: lastActiveKey = TabsTypeEnum.ByLetter,
    setValue: setLastActiveKey,
  } = useLocalStorage<string>({
    key: `platformShopTreeSelectActiveKey`,
    type: 'string',
  });

  const getShopList = useCallback(
    async (params?: BasicShopSearchInputParams) => {
      const { enable = 1, ...rest } = params || {};
      const res = await queryShopList({
        ...(rest || {}),
        enable: Boolean(enable),
      });
      if (res.success) {
        setShopList(res.data || []);
      }
    },
    [queryShopList],
  );

  const getShopTreeList = useCallback(
    async (params?: BasicShopPullDownShowParams & { searchKey?: string }) => {
      const { enable = 1, searchKey, ...rest } = params || {};
      const res = await queryShopTreeList({
        enable,
        shopName: searchKey,
        ...(rest || {}),
      });
      if (res.success) {
        setShopTreeList(res.data || []);
      }
    },
    [queryShopTreeList],
  );

  const getShopData = useCallback(
    (tabKey: TabsTypeEnum, params?: CommonRecord) => {
      if (tabKey === TabsTypeEnum.ByLetter) {
        void getShopList(params);
      } else {
        void getShopTreeList(params);
      }
    },
    [getShopList, getShopTreeList],
  );

  const onTabChange = useCallback(
    (value: string) => {
      const tabKey = value as TabsTypeEnum;
      setActiveKey(tabKey);
      setLastActiveKey(tabKey);
      const params = customSelectModalRef?.current?.getSearchValues();
      getShopData(tabKey, params);
    },
    [getShopData, setLastActiveKey],
  );

  /**搜索 */
  const onSearch = useCallback(
    (params: CommonRecord) => {
      getShopData(activeKey, params);
    },
    [activeKey, getShopData],
  );

  const updateSelectedKeys = useCallback(
    (selectedKeys: { key: string; value: string }[]) => {
      setSelectedKeys(selectedKeys);
      setIndeterminate(
        selectedKeys?.length > 0 && selectedKeys?.length !== shopList?.length,
      );
      setCheckAll(selectedKeys?.length === shopList?.length);
    },
    [shopList?.length],
  );

  /**全选 */
  const onCheckAllChange = useCallback(
    (checked: boolean) => {
      setCheckAll(checked);
      setIndeterminate(false);
      if (checked) {
        setSelectedKeys(shopList);
      } else {
        setSelectedKeys([]);
      }
    },
    [shopList],
  );

  /**反选 */
  const onInvertSelect = useCallback(() => {
    const newSelectedKeys = shopList?.filter(
      (item) => !selectedKeys?.find((item2) => item.value === item2.value),
    );
    updateSelectedKeys(newSelectedKeys);
  }, [selectedKeys, shopList, updateSelectedKeys]);

  const onCheckboxChange = useCallback(
    (checked: boolean, obj: { key: string; value: string }) => {
      let newSelectedKeys = cloneDeep(selectedKeys);
      if (checked) {
        newSelectedKeys.push(obj);
      } else {
        newSelectedKeys = newSelectedKeys.filter(
          (item) => item.value !== obj.value,
        );
      }

      updateSelectedKeys(newSelectedKeys);
    },
    [selectedKeys, updateSelectedKeys],
  );

  /**按平台展示-平台类型 */
  const onGroupCheckboxChange = useCallback(
    (checked: boolean, shopList: PullDownPlatformShopDTO[]) => {
      let newSelectedKeys = cloneDeep(selectedKeys);
      if (checked) {
        shopList?.forEach((item) => {
          if (!newSelectedKeys?.find((item2) => item2.value === item.id)) {
            newSelectedKeys.push({
              key: item.shopName,
              value: item.id,
            });
          }
        });
      } else {
        newSelectedKeys = newSelectedKeys.filter((item) => {
          return !shopList.find((item2) => item.value === item2.id);
        });
      }

      updateSelectedKeys(newSelectedKeys);
    },
    [selectedKeys, updateSelectedKeys],
  );

  const showModal = useCallback(() => {
    customSelectModalRef?.current?.showModal();
    getShopData(lastActiveKey as TabsTypeEnum);
    setActiveKey(lastActiveKey as TabsTypeEnum);
    if (Array.isArray(value) && value?.length) {
      const initSelectedKeys = value.map((item) => {
        return typeof item === 'object'
          ? {
              key: item?.key,
              value: item?.value,
            }
          : {
              key: item,
              value: item,
            };
      });
      setSelectedKeys(initSelectedKeys);
    }
  }, [getShopData, lastActiveKey, value]);

  const onOk = useCallback(() => {
    onChange?.(selectedKeys);
  }, [onChange, selectedKeys]);

  const onCancel = useCallback(() => {
    setShopList([]);
    setShopTreeList([]);
    setActiveKey(TabsTypeEnum.ByLetter);
    setSelectedKeys([]);
  }, []);

  return {
    ...props,
    customSelectModalRef,
    activeKey,
    selectedKeys,
    checkAll,
    indeterminate,
    groupedOptions,
    shopTreeList,
    isShopListLoading,
    isShopTreeListLoading,
    showModal,
    onOk,
    onCancel,
    onTabChange,
    onSearch,
    onCheckAllChange,
    onInvertSelect,
    onCheckboxChange,
    onGroupCheckboxChange,
  };
};
