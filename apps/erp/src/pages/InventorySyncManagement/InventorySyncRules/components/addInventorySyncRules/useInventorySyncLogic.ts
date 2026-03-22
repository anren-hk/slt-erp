import { useState } from 'react';
import { useMutation, useQuery } from '@slt/net-query';
import { stockSyncRuleSaveOrUpdate, stockSyncRuleById } from '@slt/services';
import { Form, msgSuccess } from '@slt/base-ui';

type IProps = {
  id?: string;
  type?: 'add' | 'edit';
};

export const useInventorySyncLogic = (props: IProps) => {
  const { id, type } = props;
  const [detailInfo, setDetailInfo] = useState<any>();
  const [form] = Form.useForm<any>();
  const { mutate: syncRuleSaveOrUpdate, isMutating: saveLoading } = useMutation(
    stockSyncRuleSaveOrUpdate,
  );
  const { mutate: getStockSyncRuleById, isMutating: detailLoading } =
    useMutation(stockSyncRuleById);

  const formatFormData = async () => {
    const detailDataInfo = await getStockSyncRuleById({ id: id });
    if (detailDataInfo.success) {
      const detailDataInfoData = detailDataInfo?.data;
      setDetailInfo(detailDataInfo?.data);
      form?.setFieldsValue({
        ...detailDataInfo.data,
        warehouseIds: detailDataInfoData?.allWarehouses
          ? [{ label: '全部仓库', value: 'all' }]
          : detailDataInfoData?.warehouseList.map(
              (item: Record<string, any>) => {
                return {
                  value: item.id,
                  label: item.warehouseName,
                };
              },
            ) || [],
        shopIds: detailDataInfoData?.allShops
          ? [{ label: '全部店铺', value: 'all' }]
          : detailDataInfoData?.shopList.map((item: Record<string, string>) => {
              return {
                value: item.id,
                label: item.shopName,
              };
            }) || [],
        distributorIds: detailDataInfoData?.allDistributors
          ? [{ label: '全部分销商', value: 'all' }]
          : detailDataInfoData?.distributorList.map(
              (item: Record<string, string>) => {
                return {
                  value: item.id,
                  label: item.distributorName,
                };
              },
            ) || [],
        supplierIds: detailDataInfoData?.allSuppliers
          ? [{ label: '全部供应商', value: 'all' }]
          : detailDataInfoData?.supplierList.map(
              (item: Record<string, string>) => {
                return {
                  value: item.id,
                  label: item.supplierName,
                };
              },
            ) || [],
        categoryIds: detailDataInfoData?.categoryList
          ? detailDataInfoData?.categoryList.map(
              (item: Record<string, any>) => {
                return {
                  value: item.id,
                  label: item.categoryName,
                  title: item.categoryName,
                  key: item.id,
                };
              },
            )
          : [],
        spuNos: detailDataInfoData?.spuNos?.map((item) => {
          return {
            code: item,
            key: item,
          };
        }),
        skuNos: detailDataInfoData?.skuNos?.map((item) => {
          return {
            code: item,
            key: item,
          };
        }),
        effectTime: {
          startTime: detailDataInfoData?.effectTimeStart,
          endTime: detailDataInfoData?.effectTimeEnd,
          noExpiration: detailDataInfoData?.longTerm,
        },
        productTags: detailDataInfoData?.tagList
          ? detailDataInfoData?.tagList.map((item: any) => {
              return {
                label: item.tagName,
                value: item.id,
              };
            })
          : [],
      });
    }
  };

  const handleStockRulesSaveOrUpdate = async (values: any) => {
    let newParams = { ...values };
    const {
      effectTime,
      spuNos,
      skuNos,
      shopIds,
      distributorIds,
      warehouseIds,
      supplierIds,
      productTags,
      categoryIds,
    } = newParams;
    if (spuNos && spuNos?.length > 0) {
      newParams = {
        ...newParams,
        spuNos: spuNos.map((el: Record<string, any>) => el.key),
      };
    }
    if (skuNos && skuNos?.length > 0) {
      newParams = {
        ...newParams,
        skuNos: skuNos.map((el: Record<string, any>) => el.key),
      };
    }
    if (effectTime.startTime && !effectTime?.noExpiration) {
      newParams = {
        ...newParams,
        effectTimeStart: effectTime?.startTime,
        effectTimeEnd: effectTime?.endTime,
        longTerm: false,
      };
    } else {
      newParams = {
        ...newParams,
        longTerm: true,
      };
    }
    if (shopIds && shopIds.length > 0) {
      const isAll = shopIds.some((item: Record<string, any>) => {
        return item.value === 'all';
      });
      newParams = {
        ...newParams,
        shopIds: isAll
          ? []
          : shopIds.map((item: Record<string, any>) => item.value),
        allShops: isAll,
      };
    }
    if (distributorIds && distributorIds.length > 0) {
      const isAll = distributorIds.some((item: Record<string, any>) => {
        return item.value === 'all';
      });
      newParams = {
        ...newParams,
        distributorIds: isAll
          ? []
          : distributorIds.map((item: Record<string, any>) => item.value),
        allDistributors: isAll,
      };
    }
    if (warehouseIds && warehouseIds.length > 0) {
      const isAll = warehouseIds.some((item: Record<string, any>) => {
        return item.value === 'all';
      });
      newParams = {
        ...newParams,
        warehouseIds: isAll
          ? []
          : warehouseIds.map((item: Record<string, any>) => item.value),
        allWarehouses: isAll,
      };
    }
    if (supplierIds && supplierIds.length > 0) {
      const isAll = supplierIds.some((item: Record<string, any>) => {
        return item.value === 'all';
      });
      newParams = {
        ...newParams,
        supplierIds: isAll
          ? []
          : supplierIds.map((item: Record<string, any>) => item.value),
        allSuppliers: isAll,
      };
    }
    if (productTags && productTags.length > 0) {
      newParams = {
        ...newParams,
        productTags: productTags.map((item: Record<string, any>) => item.value),
      };
    }
    if (categoryIds && categoryIds.length > 0) {
      newParams = {
        ...newParams,
        categoryIds: categoryIds.map((item: Record<string, any>) => item.value),
      };
    }

    delete newParams.effectTime;
    const res = await syncRuleSaveOrUpdate({
      id: type === 'add' ? '' : id,
      ...newParams,
    });

    if (res.success) {
      msgSuccess(`${type === 'add' ? '新增' : '修改'}成功`);
      return true;
    }
    return false;
  };
  return {
    handleStockRulesSaveOrUpdate,
    formatFormData,
    form,
    detailLoading,
    saveLoading,
  };
};
