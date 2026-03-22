import type {
  SelectedPlatformTypeDetail,
  ShopAuthStatus,
  ShopAuthType,
  ShopType,
} from '@/components/biz';
import { Modal, msgSuccess } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { PlatformMappingDTO, QueryShopListDTO } from '@slt/services';
import {
  basicDeleteShop,
  basicEnableShop,
  basicQueryAuthorizeUrl,
  basicQueryPlatformMapping,
  basicQueryPlatformTypeList,
  basicQuerySubscriptionUrl,
} from '@slt/services';
import { useMount } from 'ahooks';
import { useCallback, useRef, useState } from 'react';

export type ShopListDTO = QueryShopListDTO & {
  /** 费用单前端会自己添加一个shopId */
  shopId: string;
  /**店铺类型 */
  shopType: ShopType;
  /**授权状态 */
  extStatus: ShopAuthStatus;
  /**授权类型 */
  authType: ShopAuthType;
};

export const useShopList = () => {
  const [shopTypeList, setShopTypeList] = useState<
    SelectedPlatformTypeDetail[]
  >([]);
  const [platformMappingList, setPlatformMappingList] = useState<
    PlatformMappingDTO[]
  >([]);

  const tableRef = useRef<BizTableRef<ShopListDTO>>(null);

  const { mutate: enableShop } = useMutation(basicEnableShop);
  const { mutate: deleteShop } = useMutation(basicDeleteShop);
  const { mutate: queryAuthorizeUrl } = useMutation(basicQueryAuthorizeUrl);
  const { mutate: querySubscriptionUrl } = useMutation(
    basicQuerySubscriptionUrl,
  );
  const { mutate: queryPlatformMapping } = useMutation(
    basicQueryPlatformMapping,
  );
  const { mutate: queryPlatformTypeList } = useMutation(
    basicQueryPlatformTypeList,
  );

  useMount(() => {
    void getPlatformMapping();
  });

  const getPlatformMapping = async () => {
    const res = await queryPlatformMapping();
    if (res.data) {
      setPlatformMappingList(res.data);
      void getShopTypeList(res.data);
    }
  };

  const getShopTypeList = async (platformMapping: PlatformMappingDTO[]) => {
    const params = {
      page: 1,
      pageSize: 999,
    };
    const res = await queryPlatformTypeList(params);

    if (res.data) {
      const { list = [] } = res.data || {};
      const newList: SelectedPlatformTypeDetail[] = [];
      if (list?.length) {
        list?.forEach((item) => {
          const result = platformMapping?.find(
            (item2) => item.platformCode === item2.key,
          );
          if (result) {
            newList.push({
              ...item,
              mappingPlatformTypeCode: result?.key,
              mappingPlatformTypeValue: result?.value,
              mappingPlatformTypeName: result?.desc,
            });
          }
        });
      }

      setShopTypeList(newList);
    }
  };

  /**启用禁用 */
  const onEnable = async (obj: {
    id: string;
    value: boolean;
    callback?: () => void;
  }) => {
    const { id, value, callback } = obj;
    if (id) {
      const params = {
        id,
        enable: Number(value),
      };
      const res = await enableShop(params);
      if (res.success) {
        msgSuccess('操作成功');
        onReload();
        callback?.();
      }
    }
  };

  /**删除店铺 */
  const onDeleteShop = (id: string) => {
    if (id) {
      Modal.confirm({
        title: '是否确认删除该店铺？',
        onOk: async () => {
          const res = await deleteShop(id);
          if (res.success) {
            msgSuccess('操作成功');
            onReload();
          }
        },
      });
    }
  };

  /**授权*/
  const onAuthorize = (id: string, enable: boolean) => {
    /**未启用时，先启用再授权 */
    if (!enable) {
      Modal.confirm({
        title: '是否需要启用店铺并进行授权？',
        onOk: () => {
          void onEnable({
            id,
            value: true,
            callback: () => {
              void getAuthorizeUrl(id);
            },
          });
        },
      });
    } else {
      void getAuthorizeUrl(id);
    }
  };

  const getAuthorizeUrl = async (id: string) => {
    if (id) {
      const { data } = await queryAuthorizeUrl(id);
      if (data) {
        window.open(data, '_blank');
      }
    }
  };

  /**订购服务 */
  const onOrderServices = async (id?: string) => {
    if (id) {
      const { data } = await querySubscriptionUrl(id);
      if (data) {
        window.open(data, '_blank');
      }
    }
  };

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  return {
    tableRef,
    shopTypeList,
    platformMappingList,
    onEnable,
    onReload,
    onDeleteShop,
    onAuthorize,
    onOrderServices,
  };
};
