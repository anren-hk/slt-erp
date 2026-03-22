import { useTabSearchParams } from '@/store/system';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useQuery } from '@slt/net-query';
import { omsSaleOrderDetail } from '@slt/services';
import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { OrderBillBusinessType } from '@slt/utils';
import {
  CreateBusinessType,
  GoodsCombineType,
  ReverseOrderBillBusinessMapping,
} from '@slt/utils';
import type { SalesOrderAddFormProps } from './type';
export const useOrderCopy = (form: FormInstance<SalesOrderAddFormProps>) => {
  const [orderDetails, setOrderDetails] = useState<CommonRecord>();
  const [logicLoading, setLogicLoading] = useState(false);
  const searchParams = useTabSearchParams();
  const orderId = searchParams.get('id') ?? '';
  const { data, isLoading } = useQuery(
    orderId ? omsSaleOrderDetail({ saleOrderId: orderId }) : null,
  );

  useEffect(() => {
    if (data) {
      setLogicLoading(true);
      /**业务类型 */
      const createBusinessType =
        ReverseOrderBillBusinessMapping[
        (data?.businessType as OrderBillBusinessType) || 1
        ];

      /**店铺-仅普通、分销订单支持复制店铺 */
      const shopId =
        [CreateBusinessType['普通'], CreateBusinessType['分销']].includes(
          createBusinessType,
        ) && data?.shopId
          ? {
            value: data?.shopId,
            label: data?.shopName,
          }
          : undefined;

      /**地址*/
      let deliveryAddress = undefined;
      if (data?.addressDTO?.cascadeNodeIdList?.length) {
        const [provinceId, cityId, areaId, streetId] =
          data?.addressDTO?.cascadeNodeIdList ?? [];
        const list = [
          {
            value: provinceId,
            label: data?.province,
          },
          {
            value: cityId,
            label: data?.city,
          },
          {
            value: areaId,
            label: data?.area,
          },
        ];

        /**订单地址支持只选到区级 */
        if (streetId) {
          list.push({
            value: streetId,
            label: data?.town,
          });
        }

        deliveryAddress = list;
      }

      const echoFormValues = {
        createBusinessType,
        shopId,
        supplierId:
          data?.supplierId && !data?.qiMenSupplierFlag
            ? {
              value: data?.supplierId,
              label: data?.supplierName,
            }
            : undefined,
        warehouseId: data?.warehouseId
          ? {
            value: data?.warehouseId,
            label: data?.warehouseName,
          }
          : undefined,
        logisticsId: data?.logisticsId
          ? {
            value: data?.logisticsId,
            label: data?.logisticsName,
          }
          : undefined,
        receiveAddressRequest: {
          receiverName: data?.receiverName,
          receiverMobile: data?.receiverMobile,
          receiverTel: data?.receiverTel,
          receiverAddress: data?.receiverAddress,
          deliveryAddress,
        },
        saleOrderDetailRequests: data?.saleOrderDetailVoList
          ?.filter((el) => el?.status === true && !el?.virtualDelivery) //复制商品时需过滤掉虚拟发货商品
          ?.map((item, index) => {
            return {
              ...item,
              sourceSpuId: item?.supplierGoodsId || '',
              sourceSkuId: item?.supplierSkuId || '',
              discountRate: item.discountRate ?? 1,
              type: item.combine
                ? GoodsCombineType.组合
                : GoodsCombineType.普通,
              index: index + 1,
              weight: Number(item?.weight || 0) / Number(item.goodsNum || 0),
              uid: uuidv4(),
              goodsAmount: item?.giftFlag ? 0 : item.goodsAmount,
            };
          }),
      };
      setOrderDetails(echoFormValues);
      setTimeout(() => {
        form.resetFields();
        setLogicLoading(false);
      }, 300);
    }
  }, [data, form]);

  return {
    orderDetails,
    isLoading,
    logicLoading,
  };
};
