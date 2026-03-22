import { useCallback, useState } from 'react';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { v4 as uuidv4 } from 'uuid';
import { Typography, Modal, msgSuccess, Form, msgWarn } from '@slt/base-ui';
import {
  retainNumberFourDecimal,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import {
  omsOrderDetailDeleteGoods,
  omsOrderDetailAddGift,
  omsOrderDetailExchangeGift,
  omsOrderDetailAddGoods,
  omsSaleOrderListDetail,
  omsOrderDetailChangeAmount,
  omsSaleOrderGoodsChangeMulti,
  omsSaleOrderGoodsCancelMarkVirtualDelivery,
  omsSaleOrderGoodsMarkVirtualDelivery,
} from '@slt/services';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';
import { useFilterRepeatGoods } from '@/pages/orderAdd/useFilterRepeatGoods';
import { getVirtualDeliveryTag } from '@/utils/tags';
export const goodsNumFieldName = 'customGoodsNum';

export const useDetailAddGoods = <T extends CommonRecord>(props: {
  onChange?: (value: T[]) => void;
  id: string;
  value: T[];
  /**刷新 */
  onReload?: () => void;
}) => {
  const { value, onChange, id, onReload } = props;
  const [loading, setLoading] = useState(false);
  const form = Form.useFormInstance();
  const { mutate: deleteDetailGoods } = useMutation(omsOrderDetailDeleteGoods);
  const { mutate: onExchangeGift } = useMutation(omsOrderDetailExchangeGift);
  const { mutate: querySaleOrderSkuList } = useMutation(omsSaleOrderListDetail);
  const { mutate: onChangeAmount } = useMutation(omsOrderDetailChangeAmount);
  const { mutate: markVirtualDelivery } = useMutation(
    omsSaleOrderGoodsMarkVirtualDelivery,
  );
  const { mutate: cancelMarkVirtualDelivery } = useMutation(
    omsSaleOrderGoodsCancelMarkVirtualDelivery,
  );

  const { mutate: onExchangeGoodsMulti } = useMutation(
    omsSaleOrderGoodsChangeMulti,
  );

  const { onFilterRepeatGoods } = useFilterRepeatGoods();

  // 格式化商品信息 字段关联
  const formatGoodsItem = (skuCell: BasicGoodsPageSkuDTO, index: number) => {
    const {
      specPicUrlList,
      uid,
      id,
      goodsNo,
      goodsSkuName,
      goodsSkuNo,
      goodsId,
      goodsName,
      weight,
      supplierName,
      purchasePrice = 0,
      supplierId,
      standardPrice,
      type,
      sourceSpuId,
      sourceSkuId,
      distributionType,
      goodsNum = 1,
      tagInfoList,
    } = skuCell;
    const [specPicUrl] = specPicUrlList || [];

    /**仅分销商品才需要传供应商信息 */
    const supplierInfo =
      distributionType === DistributionTypeEnum.Distribution
        ? {
            supplierId: supplierId,
            supplierName: supplierName,
          }
        : {};

    return {
      index: index + 1,
      skuId: id,
      goodsId,
      goodsPic: specPicUrl?.url,
      goodsCode: goodsNo,
      skuName: goodsSkuName,
      skuCode: goodsSkuNo,
      originalPrice: standardPrice,
      combine: type === GoodsCombineType.组合 ? true : false,
      goodsName,
      weight,
      price: standardPrice,
      goodsAmount: standardPrice || 0 * 1,
      discountRate: 1,
      //优惠分摊
      discountedAllocationAmount: 0,
      purchasePrice: purchasePrice,
      purchaseAmount: purchasePrice * 1 || 0,
      uuid: uid ?? uuidv4(),
      supplierGoodsId: sourceSpuId,
      supplierSkuId: sourceSkuId,
      distributionType: distributionType,
      goodsNum,
      standardPrice,
      ...supplierInfo,
      virtualDelivery: getVirtualDeliveryTag(tagInfoList) ? 1 : 0,
    };
  };

  //刷新商品列表
  const refreshGoodsList = useCallback(
    async (saleOrderId: string) => {
      if (onReload) {
        onReload();
      } else {
        setLoading(true);
        const res = await querySaleOrderSkuList({ saleOrderId });
        setLoading(false);
        if (res.success && res.data) {
          form.setFieldValue('saleOrderDetailVoList', res.data);
        }
      }
    },
    [onReload, querySaleOrderSkuList, form],
  );

  //添加商品/赠品
  const onSelectedGoodsOrGoods = useCallback(
    async (list: BasicGoodsPageSkuDTO[], flag: 'goods' | 'gift') => {
      setLoading(true);
      let formatList =
        flag === 'goods'
          ? list.map(formatGoodsItem)
          : list.map(formatGoodsItem).map((item) => ({
              ...item,
              price: 0,
              discountRate: 1,
              goodsAmount: 0,
              purchasePrice: 0,
              giftFlag: true,
            }));

      /**不允许添加重复商品，赠品可以重复 */
      if (flag === 'goods') {
        formatList = onFilterRepeatGoods(value, formatList);
      }

      if (formatList?.length) {
        const params = {
          saleOrderId: id,
          saleOrderDetailRequestList: formatList,
        };

        const response = await net.fetch(
          flag === 'goods'
            ? omsOrderDetailAddGoods(params)
            : omsOrderDetailAddGift(params),
        );
        setLoading(false);
        if (response.success) {
          msgSuccess('操作成功');
          void refreshGoodsList(id);
        }
      }

      setLoading(false);
    },
    [id, onFilterRepeatGoods, refreshGoodsList, value],
  );
  //更换订单详情商品
  const onChangeDetailGoods = useCallback(
    async (list: BasicGoodsPageSkuDTO[], record: T, isGift: boolean) => {
      setLoading(true);
      const formatList = isGift
        ? list.map(formatGoodsItem).map((item) => ({
            ...item,
            price: 0,
            discountRate: 1,
            goodsAmount: 0,
            purchasePrice: 0,
            giftFlag: true,
          }))
        : list.map((item, index) => {
            const result = formatGoodsItem(item, index);
            return {
              ...result,
              /**换商品时如果不录入商品数量则取原商品数量，goodsNum需传空 */
              goodsNum: item[goodsNumFieldName as keyof BasicGoodsPageSkuDTO],
            };
          });

      const params = {
        saleOrderId: record?.saleOrderId as string,
        saleOrderDetailId: record?.id as string,
        ...(isGift
          ? { orderDetailRequest: formatList[0] }
          : { saleOrderDetailRequestList: formatList }),
      };
      const response = record?.giftFlag
        ? await onExchangeGift(params)
        : await onExchangeGoodsMulti(params);
      setLoading(false);
      if (response.success) {
        msgSuccess('操作成功');
        void refreshGoodsList(record?.saleOrderId);
      }
    },
    [onExchangeGift, onExchangeGoodsMulti, refreshGoodsList],
  );

  //删除商品
  const onDeleteGoodsInfo = useCallback(
    async (record: T) => {
      const { srcChannel, mallOrderDetailId } = record;
      const cannotConfirmOrder = [101, 102, 103, 108];
      if (cannotConfirmOrder.includes(srcChannel) || !!mallOrderDetailId) {
        setLoading(true);
        const res = await deleteDetailGoods({
          saleOrderId: record?.saleOrderId as string,
          saleOrderDetailId: record?.id as string,
        });
        setLoading(true);
        if (res.success) {
          msgSuccess('删除成功');
          onChange?.(value?.filter((item) => item.id !== record.id));
          onReload?.();
        }
      } else {
        Modal.confirm({
          title: '提示',
          content: (
            <Typography.Text>
              删除线上订单的商品再拆分订单，删除的商品可能
              <Typography.Text className="text-warning-text">
                不会上传发货物流
              </Typography.Text>
              ，导致平台订单一直显示未发货。
            </Typography.Text>
          ),
          okText: '已知晓继续删除',
          onOk: async () => {
            const res = await deleteDetailGoods({
              saleOrderId: record?.saleOrderId as string,
              saleOrderDetailId: record?.id as string,
            });
            if (res.success) {
              msgSuccess('删除成功');
              void refreshGoodsList(record?.saleOrderId);
            }
          },
        });
      }
    },
    [deleteDetailGoods, onChange, value, onReload, refreshGoodsList],
  );

  //修改商品信息
  const onChangeGoodsInfo = useCallback(
    async (e: React.FocusEvent<HTMLInputElement>, currentRow: T) => {
      const { value: inputValue, id } = e.target;
      const newValue = inputValue.replace(/[^\d.]/g, '');
      const currentData = value.find((el) => el.id === currentRow.id);

      let params = {
        ...currentData,
      };

      /**修改数量 */
      if (id === 'goodsNum' && currentData) {
        const newGoodsNum = Math.round(Number(newValue)) || 1;
        if (newGoodsNum === Number(currentData?.[id])) {
          return;
        }

        const totalAmount = currentData
          ? retainNumberTwoDecimal(
              Number(newGoodsNum) * Number(currentData?.price) || 0,
            )
          : 0;
        params = {
          ...params,
          goodsNum: newGoodsNum,
          totalAmount,
          goodsAmount:
            totalAmount - Number(currentData?.shopDisCountAmount) || 0,
        };
      }

      /**修改单价 */
      if (id === 'price' && currentData) {
        const newPrice = retainNumberFourDecimal(Number(newValue));
        if (newPrice === Number(currentData?.[id])) {
          // 销售单价不变
          return;
        }

        const totalAmount = currentData
          ? retainNumberTwoDecimal(
              newPrice * Number(currentData?.goodsNum) || 0,
            )
          : 0;

        params = {
          ...params,
          price: newPrice,
          totalAmount,
          goodsAmount:
            totalAmount - Number(currentData?.shopDisCountAmount) || 0,
        };
      }

      setLoading(true);
      await onChangeAmount({
        saleOrderId: currentRow?.saleOrderId as string,
        saleOrderDetailId: currentRow?.id as string,
        orderDetailRequest: params,
      });

      setLoading(false);
      void (onReload
        ? onReload?.()
        : refreshGoodsList(currentRow?.saleOrderId));
    },
    [value, onChangeAmount, refreshGoodsList, onReload],
  );

  /**换商品，一换多时数量必填*/
  const onGoodsNumValidate = useCallback((list?: BasicGoodsPageSkuDTO[]) => {
    if (list && list?.length > 1) {
      const result = list?.every(
        (item) => !!item[goodsNumFieldName as keyof BasicGoodsPageSkuDTO],
      );
      !result && msgWarn('换商品一换多时数量必填');
      return result;
    }
    return true;
  }, []);

  /**标记虚拟发货/取消标记虚拟发货 */
  const onMarkVirtualDelivery = useCallback(
    async (record: T, cancelMark = false) => {
      const api = cancelMark ? cancelMarkVirtualDelivery : markVirtualDelivery;
      const param = {
        saleOrderId: record?.saleOrderId as string,
        saleOrderDetailId: record?.id as string,
      };
      setLoading(true);
      const res = await api(param).finally(() => setLoading(false));
      if (res.success) {
        msgSuccess('操作成功');
        void refreshGoodsList(id);
      }
    },
    [cancelMarkVirtualDelivery, id, markVirtualDelivery, refreshGoodsList],
  );

  return {
    loading,
    onSelectedGoodsOrGoods,
    onChangeDetailGoods,
    onDeleteGoodsInfo,
    formatGoodsItem,
    onChangeGoodsInfo,
    refreshGoodsList,
    onGoodsNumValidate,
    onMarkVirtualDelivery,
  };
};
