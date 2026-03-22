import type { PurchaseBillDetailDTO } from '@/pages/purchaseOrder/types';
import { Modal, type NewFormInstance } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicMerchantBaseInfoQueryTax,
  basicPriceRetrievalLevelConfigQueryLevelPurchasePrice,
} from '@slt/services';
import { isNaN, isNil } from 'lodash-es';
import { useCallback, useRef } from 'react';
import type { OriginalSelectedGoodsDTO } from './types';
import type { PurchaseInWarehouseBillDetailInfo } from '@/pages/inWarehouseManagement/types';

type Props = {
  originOrderId?: 'returnBillNo' | 'orderId';
  /** 是否开启管税 */
  openTaxRate?: boolean;
  form: NewFormInstance<PurchaseInWarehouseBillDetailInfo>;
};

type PriceInfo = {
  price?: number; // 可选字段，表示价格
  discount?: number; // 可选字段，表示折扣
};

// 这里的类型其实有2种，直接添加的类型和导入的类型
type U = OriginalSelectedGoodsDTO & { skuId?: string; discount?: number };

export const usePreDiscountPrice = (props?: Props) => {
  const { originOrderId, openTaxRate, form } = props || {};
  const prevSupplierIdRef = useRef<
    { label: string; value: string } | undefined
  >();

  const { mutate: queryPriceRetrievalLevelConfigQueryLevelPurchasePrice } =
    useMutation(basicPriceRetrievalLevelConfigQueryLevelPurchasePrice);
  const { mutate: merchantBaseInfoQueryTax } = useMutation(
    basicMerchantBaseInfoQueryTax,
  );

  /** 获取供应商的采购税率 */
  const getSupplierTax = useCallback(
    async (supplierId?: string) => {
      if (supplierId) {
        const { success, data } = await merchantBaseInfoQueryTax({
          id: supplierId,
        });
        if (success && !isNil(data) && !isNaN(Number(data))) {
          return Number(data);
        }
      }
    },
    [merchantBaseInfoQueryTax],
  );

  // 用来获取商品单价和折扣
  const getPriceAndDiscount = useCallback(
    async <T extends PurchaseBillDetailDTO>(
      supplierId: string,
      datasource: T[],
    ) => {
      if (!datasource.length) {
        return [];
      }

      const skuIdList = originOrderId
        ? datasource
            .filter(
              (v) =>
                v.isBom ||
                (!v.isBom && !v.isChild && !v.isGift && !v[originOrderId]),
            )
            .map((v) => v.skuId)
            .filter((v) => v !== undefined)
        : datasource.map((v) => v.skuId).filter((v) => v !== undefined);

      if (!skuIdList.length) {
        return [];
      }

      const warehouseId =
        form?.getFieldsValue()?.warehouseId?.value || undefined;

      const res = await queryPriceRetrievalLevelConfigQueryLevelPurchasePrice({
        supplierId,
        warehouseId,
        skuIdList,
      });

      return res.success && res.data?.detailList ? res.data?.detailList : [];
    },
    [
      form,
      originOrderId,
      queryPriceRetrievalLevelConfigQueryLevelPurchasePrice,
    ],
  );

  // 更新价格和折扣的映射表
  const createPriceMap = (
    priceList: { skuId: string; price?: number; discount?: number }[],
  ): Map<string, PriceInfo> => {
    return priceList.reduce((map, { skuId, price, discount }) => {
      const existingPriceInfo = map.get(skuId) || {};
      if (!isNil(price)) {
        existingPriceInfo.price = price;
      }
      if (!isNil(discount)) {
        existingPriceInfo.discount = discount;
      }

      map.set(skuId, existingPriceInfo);
      return map;
    }, new Map<string, PriceInfo>());
  };

  const modifyPriceAndDiscount = useCallback(
    async <T extends PurchaseBillDetailDTO>(
      supplierId: { label: string; value: string },
      datasource: T[],
      list?: U[],
      overwrite = true,
      requeryTax = true,
    ) => {
      const { value } = supplierId;
      prevSupplierIdRef.current = supplierId;

      const supplierTax = requeryTax ? await getSupplierTax(value) : undefined;
      const priceList = await getPriceAndDiscount(value, datasource);

      const priceMap = createPriceMap(priceList);

      return datasource.map((item) => {
        const priceInfo = priceMap.get(item.skuId ?? '');

        let parentDiscount = 1;
        if (item?.isChild) {
          // 子商品的折扣取组合品的折扣
          const parentSkuId = datasource.find(
            (r) => item?.parent_uid === r.uid,
          )?.skuId;
          parentDiscount = priceMap.get(parentSkuId ?? '')?.discount || 1;
        }

        /** 不是组合品*/
        const isNonBom = !item.isBom && !item.isChild;
        /** 不是赠品 */
        const isNoGift = !item.isGift;
        /** 不是原单 */
        const isNoOriginOrderId = originOrderId && !item[originOrderId];
        /** 不是原单的组合品*/
        const isBomNoOriginOrderId = item.isBom && isNoOriginOrderId;
        /** 税率(优先使用供应商的采购税率) */
        const newTax = item?.isBom
          ? undefined
          : (isNil(supplierTax) ? item?.taxRate : supplierTax) || 0;

        if (
          (priceInfo && isNonBom && isNoGift && isNoOriginOrderId) ||
          (priceInfo && isBomNoOriginOrderId)
        ) {
          let finalDiscount;
          if (!overwrite && list) {
            /** 只有导入的时候执行这里
             * * 若导入时商品填写了折扣(存在originDiscount字段)，则优先使用导入填的折扣
             * * 若导入没有填写折扣，则优先使用价格本设置的折扣，最后使用discount(有默认值)
             */

            finalDiscount = isNil(item?.originDiscount)
              ? priceInfo.discount || item.discount
              : item.originDiscount;
          }

          return {
            ...item,
            costAmount: overwrite
              ? priceInfo.price
              : item.costAmount || priceInfo.price,
            discount: overwrite ? (priceInfo.discount ?? 1) : finalDiscount,
            tax: newTax,
          };
        }

        return {
          ...item,
          tax: newTax,
          discount: overwrite && item.isChild ? parentDiscount : item.discount,
        };
      });
    },
    [getSupplierTax, getPriceAndDiscount, originOrderId],
  );

  const modifyPriceAndDiscountV2 = useCallback(
    async <T extends PurchaseBillDetailDTO>(
      supplierId: { label: string; value: string },
      datasource: T[],
      list?: U[],
      overwrite = true,
    ) => {
      const { value } = supplierId;
      prevSupplierIdRef.current = supplierId;
      const supplierTax = await getSupplierTax(value);
      const priceList = await getPriceAndDiscount(value, datasource);
      const priceMap = createPriceMap(priceList);

      return datasource.map((item) => {
        const priceInfo = priceMap.get(item.skuId ?? '');
        /** 不是组合品*/
        const isNonBom = !item.isBom && !item.isChild;
        /** 不是赠品 */
        const isNoGift = !item.isGift;
        // /** 不是原单 */
        // const isNoOriginOrderId = originOrderId && !item[originOrderId];
        // /** 不是原单的组合品*/
        // const isBomNoOriginOrderId = item.isBom && isNoOriginOrderId;
        /** 税率(优先使用供应商的采购税率) */
        const newTax = item?.isBom
          ? 0
          : (isNil(supplierTax) ? item?.taxRate : supplierTax) || 0;

        if (priceInfo && isNonBom && isNoGift) {
          let finalDiscount;
          if (!overwrite) {
            /** 只有导入的时候执行这里
             * * 若导入时商品填写了折扣(存在originDiscount字段)，则优先使用导入填的折扣
             * * 若导入没有填写折扣，则优先使用价格本设置的折扣，最后使用discount(有默认值)
             */

            finalDiscount = isNil(item?.originDiscount)
              ? priceInfo.discount || item.discount
              : item.originDiscount;
          }

          return {
            ...item,
            costAmount: overwrite
              ? priceInfo.price
              : item.costAmount || priceInfo.price,
            discount: overwrite ? (priceInfo.discount ?? 1) : finalDiscount,
            tax: newTax, // 优先使用供应商的采购税率
          };
        }

        return { ...item, tax: newTax };
      });
    },
    [getSupplierTax, getPriceAndDiscount],
  );

  // modal提示修改商品折前单价和折扣
  const modifyPriceAndDiscountByModal = useCallback(
    <T extends PurchaseBillDetailDTO>(
      supplierId: { label: string; value: string },
      datasource: T[],
    ): Promise<T[]> => {
      const { label, value } = supplierId;
      return new Promise((resolve, reject) => {
        Modal.confirm({
          title: '提示',
          content: `切换供应商是否需要按新供应商重新匹配${openTaxRate ? '单价/折扣/税率' : '折前单价和折扣'}？`,
          onOk: async () => {
            try {
              const res = await modifyPriceAndDiscount(supplierId, datasource);
              prevSupplierIdRef.current = { label, value };
              resolve(res);
            } catch (error) {
              reject(new Error('修改价格和折扣时发生错误'));
            }
          },
          onCancel: () => {
            prevSupplierIdRef.current = { label, value };
            resolve([]);
          },
        });
      });
    },
    [openTaxRate, modifyPriceAndDiscount],
  );

  // modal提示修改商品折前单价和折扣
  const modifyPriceAndDiscountByModalV2 = useCallback(
    <T extends PurchaseBillDetailDTO>(
      supplierId: { label: string; value: string },
      datasource: T[],
    ): Promise<T[]> => {
      const { label, value } = supplierId;

      return new Promise((resolve, reject) => {
        Modal.confirm({
          title: '提示',
          content: `切换供应商是否需要按新供应商重新匹配${openTaxRate ? '单价/折扣/税率' : '折前单价和折扣'}？`,
          onOk: async () => {
            try {
              const res = await modifyPriceAndDiscountV2(
                supplierId,
                datasource,
              );
              prevSupplierIdRef.current = { label, value };
              resolve(res);
            } catch (error) {
              reject(new Error('修改价格和折扣时发生错误'));
            }
          },
          onCancel: () => {
            prevSupplierIdRef.current = { label, value };
            resolve([]);
          },
        });
      });
    },
    [modifyPriceAndDiscountV2, openTaxRate],
  );

  return {
    prevSupplierIdRef,
    getPriceAndDiscount,
    modifyPriceAndDiscount,
    modifyPriceAndDiscountV2,
    modifyPriceAndDiscountByModal,
    modifyPriceAndDiscountByModalV2,
  };
};
