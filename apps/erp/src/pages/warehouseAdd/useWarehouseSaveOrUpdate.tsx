import { useCallback, useEffect, useMemo } from 'react';
import { useMount } from 'ahooks';
import { Form, msgSuccess } from '@slt/base-ui';
import { useActions, useTabSearchParams } from '@/store/system';
import { useMutation, useQuery } from '@slt/net-query';
import type {
  BasicWarehouseSaveOrUpdateParams,
  WarehouseContactInfoDTO,
} from '@slt/services';
import {
  basicWarehouseGetWarehouseById,
  basicWarehouseSaveOrUpdate,
} from '@slt/services';
import { WarehouseContactType } from '@slt/utils';
import { useGenSpellCode } from '@/hooks/bizHooks/useGenSpellCode';
import { specialTreeNode } from '../warehouseMgmt/constants';

type WarehouseAddFormValues = {
  warehouseName: string;
  warehouseNo: string;
  warehouseShortName: string;
  spellCode: string;
  remark: string;
  sendInfo: WarehouseContactInfoDTO;
  collectionInfo: WarehouseContactInfoDTO;
  category: { label: string; value: string };
};

export interface WarehouseSaveCallbacks {
  onAddSuccess?: (warehouseId?: string) => void;
}

export const useWarehouseSaveOrUpdate = (
  callbacks?: WarehouseSaveCallbacks,
) => {
  const [form] = Form.useForm<WarehouseAddFormValues>();
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();

  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') ?? '';
  const categoryId = searchParams.get('categoryId') ?? undefined;
  const categoryName = searchParams.get('categoryName') ?? undefined;

  const { onGenSpellCode } = useGenSpellCode(form, 'warehouseName');

  const { mutate: saveOrUpdateWarehouse, isMutating } = useMutation(
    basicWarehouseSaveOrUpdate,
  );

  const { data, isLoading } = useQuery(
    id ? basicWarehouseGetWarehouseById(id) : null,
    {
      noCache: true,
    },
  );

  const echoSendInfo = useMemo(() => {
    return data?.contactInfos?.find(
      (item) => item.type === WarehouseContactType.SEND,
    );
  }, [data]);

  const echoCollectionInfo = useMemo(() => {
    return data?.contactInfos?.find(
      (item) => item.type === WarehouseContactType.COLLECTION,
    );
  }, [data]);

  const echoFormValues = useMemo(() => {
    const { categoryId, categoryName, ...rest } = data || {};

    /**仓库分类 */
    const category =
      categoryId && !specialTreeNode.includes(categoryId)
        ? {
            label: categoryName,
            value: categoryId,
          }
        : undefined;

    return {
      ...rest,
      sendInfo: {
        ...echoSendInfo,
        addressId: echoSendInfo?.cascadeNodeIdList,
      },
      collectionInfo: {
        ...echoCollectionInfo,
        addressId: echoCollectionInfo?.cascadeNodeIdList,
      },
      category,
    };
  }, [data, echoCollectionInfo, echoSendInfo]);

  useEffect(() => {
    data && form.resetFields();
  }, [data, form]);

  useMount(() => {
    if (categoryId && categoryName) {
      form.setFieldValue('category', {
        label: categoryName,
        value: categoryId,
      });
    }
  });

  const handleSave = (type: 'add' | 'edit' | 'common') => {
    void form.validateFields().then(async (values) => {
      const { sendInfo, collectionInfo, category, ...rest } = values;
      const { cascadeNodeIdList: sendAddressIds, ...backSendInfo } =
        echoSendInfo || {};
      const { cascadeNodeIdList: collectionAddressIds, ...backCollectionInfo } =
        echoCollectionInfo || {};
      const params: BasicWarehouseSaveOrUpdateParams = {
        ...rest,
        id,
        preset: data?.preset,
        categoryId: category?.value,
        contactInfoRequests: [
          {
            ...backSendInfo,
            ...sendInfo,
            preset: true,
            type: WarehouseContactType.SEND,
            addressId: sendInfo.addressId?.at(-1) || '',
          },
          {
            ...backCollectionInfo,
            ...collectionInfo,
            preset: true,
            type: WarehouseContactType.COLLECTION,
            addressId: collectionInfo.addressId?.at(-1) || '',
          },
        ],
      };

      const res = await saveOrUpdateWarehouse(params);
      if (res.success) {
        msgSuccess('保存成功');
        // 如果是新增，需要弹窗，编辑直接关闭
        if (type === 'add') {
          // 调用回调函数，通知父组件打开弹窗，传递仓库id
          const warehouseId = res.data;
          callbacks?.onAddSuccess?.(warehouseId);
        } else {
          closeAndRefreshPrevTab();
        }
      }
    });
  };

  const handleCancel = () => {
    closeActiveTab();
  };

  const handleCloseRefresh = useCallback(() => {
    closeAndRefreshPrevTab();
  }, [closeAndRefreshPrevTab]);

  return {
    handleSave,
    handleCancel,
    handleCloseRefresh,
    form,
    isLoading,
    isMutating,
    echoFormValues,
    onWarehouseNameBlur: onGenSpellCode,
  };
};
