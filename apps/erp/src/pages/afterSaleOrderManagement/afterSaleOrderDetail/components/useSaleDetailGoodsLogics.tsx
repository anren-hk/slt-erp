import { useCallback, useMemo, useState } from 'react';
import {
  omsAfterSalesDetailGoodsRemove,
  omsAfterSalesDetailGoodsAdd,
  omsAfterSalesDetailGoodsDetail,
  omsAfterSalesDetailGoodsDetailUpdateApplyNum,
  omsAfterSalesDetailExchangeGoods,
} from '@slt/services';
import type {
  SaleOrderDetailRequest,
  AfterSaleOrderCreateUpdateDetailRequest,
  BasicGoodsPageSkuDTO,
} from '@slt/services';
import { AfterSalesBusinessType, GoodsCombineType } from '@slt/utils';
import { Typography, Modal, msgSuccess } from '@slt/base-ui';
import { formatApplyNumber } from '../../utils';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
export const useDetailAddGoods = (props: {
  onChange?: (value: SaleOrderDetailRequest[]) => void;
  id: string;
  value: SaleOrderDetailRequest[];
  afterSaleType?: number;
  /**刷新 */
  onReload?: () => void;
  saleOrderId?: string;
}) => {
  const { value, id, onReload, afterSaleType } = props;
  const [loading, setLoading] = useState(false);
  const { mutate: deleteDetailGoods } = useMutation(
    omsAfterSalesDetailGoodsRemove,
  );
  const { mutate: onChangeAmount } = useMutation(
    omsAfterSalesDetailGoodsDetail,
  );
  const { mutate: onChangeApplyNum } = useMutation(
    omsAfterSalesDetailGoodsDetailUpdateApplyNum,
  );

  /**商品数据格式化 */
  const formatGoodsData = useCallback(
    (data: AfterSaleOrderCreateUpdateDetailRequest[]) => {
      return data.map((el) => {
        const {
          goodsPic,
          goodsId,
          goodsCode,
          goodsName,
          skuId,
          skuCode,
          skuName,
          price,
          totalAmount,
          purchasePrice,
          purchaseAmount,
          goodsNum,
          id,
          hasAfterApplyNum,
          combine,
        } = el;
        return {
          goodsPic,
          goodsId,
          goodsCode,
          goodsName,
          skuId,
          skuCode,
          skuName,
          refundType: afterSaleType,
          goodsNum,
          refundAmount: totalAmount,
          price,
          salePrice: price,
          amount: totalAmount,
          purchasePrice,
          purchaseAmount,
          hasAfterApplyNum,
          applyNum: goodsNum,
          combine,
          saleOrderDetailId: id?.includes('-copy')
            ? id.replace('-copy', '')
            : id,
        };
      });
    },
    [afterSaleType],
  );

  //刷新商品列表
  const refreshGoodsList = useCallback(() => {
    onReload?.();
  }, [onReload]);

  //添加商品/赠品
  const onSelectedGoodsOrGoods = useCallback(
    async (list: AfterSaleOrderCreateUpdateDetailRequest[]) => {
      //检查当前商品是否已存在 */
      if (list.length === 0) {
        return;
      }

      setLoading(true);
      const formatList = formatGoodsData(list);
      let returnGoods: Omit<AfterSaleOrderCreateUpdateDetailRequest, 'id'>[] =
        [];
      if (afterSaleType === AfterSalesBusinessType.换货) {
        /***需要把所选商品复制一份，一份的refundType为退货，一份的为换货 */
        const returnGoodsList = formatList.map((item) => {
          const canReturnNum = formatApplyNumber(
            Number(item.goodsNum || 0) - Number(item.hasAfterApplyNum || 0),
          );
          //实际可以退的金额
          const canReturnAmount = retainNumberTwoDecimal(
            canReturnNum * Number(item.price),
          );
          return {
            ...item,
            salePrice: item?.price,
            refundType: AfterSalesBusinessType.退货,
            applyNum: canReturnNum,
            refundAmount: canReturnAmount,
            totalAmount: canReturnAmount,
            amount: canReturnAmount,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(item.purchasePrice),
            ),
          };
        });

        const exchangeGoodsList = formatList.map((item) => {
          const canReturnNum = formatApplyNumber(
            Number(item.goodsNum || 0) - Number(item.hasAfterApplyNum || 0),
          );
          //实际可以退的金额
          const canReturnAmount = retainNumberTwoDecimal(
            canReturnNum * Number(item.price),
          );
          return {
            ...item,
            refundType: AfterSalesBusinessType.换货,
            salePrice: item.price,
            afterSaleType: AfterSalesBusinessType.换货,
            applyNum: canReturnNum,
            refundAmount: canReturnAmount,
            amount: canReturnAmount,
            totalAmount: canReturnAmount,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(item.purchasePrice),
            ),
          };
        });
        returnGoods = [...returnGoodsList, ...exchangeGoodsList];
      } else {
        formatList.forEach((el) => {
          //实际可以退的数量
          const canReturnNum = formatApplyNumber(
            Number(el.applyNum || el.goodsNum || 0) -
              Number(el.hasAfterApplyNum || 0),
          );
          //实际可以退的金额
          const canReturnAmount = retainNumberTwoDecimal(
            canReturnNum * Number(el.price),
          );
          const afterSaleDetailType =
            afterSaleType === AfterSalesBusinessType.拒收退货
              ? AfterSalesBusinessType.退货
              : afterSaleType || 1;
          returnGoods.push({
            ...el,
            afterSaleType: afterSaleDetailType,
            refundType: afterSaleDetailType,
            salePrice: el.price,
            applyNum: canReturnNum,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(el.purchasePrice),
            ),
            totalAmount: canReturnAmount,
            amount:
              afterSaleType === AfterSalesBusinessType.补发
                ? 0
                : canReturnAmount,
            refundAmount:
              afterSaleType === AfterSalesBusinessType.补发
                ? 0
                : canReturnAmount,
          });
        });
      }

      const response = await net.fetch(
        omsAfterSalesDetailGoodsAdd({
          afterSaleOrderIdList: [id],
          saleOrderDetailRequestList: returnGoods,
        }),
      );
      setLoading(false);
      if (response.success) {
        msgSuccess(`成功`);
        refreshGoodsList?.();
      }
    },
    [id, refreshGoodsList, afterSaleType, formatGoodsData],
  );

  const formatExchangeGoodsData = useCallback(
    (
      data: BasicGoodsPageSkuDTO[],
      target: AfterSaleOrderCreateUpdateDetailRequest,
    ) => {
      return data.map((skuCell) => {
        const {
          specPicUrlList,
          goodsId,
          goodsNo,
          goodsName,
          purchasePrice,
          id,
          goodsSkuNo,
          goodsSkuName,
          type,
          standardPrice,
        } = skuCell;
        const goodsNum = formatApplyNumber(target?.applyNum || 1);
        const [specPicUrl] = specPicUrlList || [];
        const uniPrice =
          afterSaleType === AfterSalesBusinessType.换货
            ? target?.price
            : standardPrice || 0;
        return {
          goodsPic:
            skuCell?.type === GoodsCombineType['组合']
              ? skuCell?.firstMainPicUrl
              : specPicUrl?.url,
          goodsId,
          goodsCode: goodsNo,
          goodsName,
          skuId: id,
          skuCode: goodsSkuNo,
          skuName: goodsSkuName,
          refundType:
            afterSaleType === AfterSalesBusinessType.拒收退货
              ? AfterSalesBusinessType.退货
              : afterSaleType,
          goodsNum,
          refundAmount: Number(goodsNum) || 1 * Number(uniPrice || 0),
          price: uniPrice,
          salePrice: standardPrice,
          amount: Number(goodsNum) || 1 * Number(uniPrice || 0),
          purchasePrice,
          purchaseAmount: Number(goodsNum) || 1 * Number(purchasePrice || 0),
          hasAfterApplyNum: target.hasAfterApplyNum,
          applyNum: goodsNum,
          beforeChangeItemAfterDetailId: target.id,
          combine: type === GoodsCombineType['组合'],
          changeOriginalSaleOrderDetailId:
            target.saleOrderDetailId ?? target.changeOriginalSaleOrderDetailId,
        };
      });
    },
    [afterSaleType],
  );

  const onExchangedGoodsOrGoods = useCallback(
    async (
      list: BasicGoodsPageSkuDTO[],
      target: AfterSaleOrderCreateUpdateDetailRequest,
    ) => {
      //检查当前商品是否已存在 */
      if (list.length === 0) {
        return;
      }

      setLoading(true);
      const formatList = formatExchangeGoodsData(list, target);

      let returnGoods: Omit<AfterSaleOrderCreateUpdateDetailRequest, 'id'>[] =
        [];
      if (afterSaleType === AfterSalesBusinessType.补发) {
        const exchangeGoodsList = formatList.map((item) => {
          const canReturnNum = formatApplyNumber(
            Number(item.goodsNum || 0) - Number(item.hasAfterApplyNum || 0),
          );
          return {
            ...item,
            refundType: AfterSalesBusinessType.补发,
            afterSaleType: AfterSalesBusinessType.补发,
            applyNum: canReturnNum,
            refundAmount: 0,
            amount: 0,
            goodsNum: 0, // 下单数量=0
            price: 0, // 售后单价=0
            totalAmount: 0, // 销售金额=0
            salePrice: 0,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(item.purchasePrice),
            ),
          };
        });
        returnGoods = [...exchangeGoodsList];
      } else {
        formatList.forEach((el) => {
          //实际可以退的数量
          const canReturnNum = formatApplyNumber(
            Number(el.applyNum || el.goodsNum || 0) -
              Number(el.hasAfterApplyNum || 0),
          );
          //实际可以退的金额
          const canReturnAmount = retainNumberTwoDecimal(
            canReturnNum * Number(el.price),
          );
          returnGoods.push({
            ...el,
            afterSaleType:
              afterSaleType === AfterSalesBusinessType.拒收退货
                ? AfterSalesBusinessType.退货
                : afterSaleType || 1,
            salePrice: el.price,
            applyNum: canReturnNum,
            purchaseAmount: retainNumberTwoDecimal(
              canReturnNum * Number(el.purchasePrice),
            ),
            totalAmount: canReturnAmount,
            amount:
              afterSaleType === AfterSalesBusinessType.补发
                ? 0
                : canReturnAmount,
            refundAmount:
              afterSaleType === AfterSalesBusinessType.补发
                ? 0
                : canReturnAmount,
          });
        });
      }

      const response = await net.fetch(
        omsAfterSalesDetailExchangeGoods({
          afterSaleOrderIdList: [id],
          saleOrderDetailRequestList: returnGoods,
        }),
      );
      setLoading(false);
      if (response.success) {
        msgSuccess(`成功`);
        refreshGoodsList?.();
      }
    },
    [id, refreshGoodsList, afterSaleType, formatExchangeGoodsData],
  );

  //删除商品
  const onDeleteGoodsInfo = useCallback(
    (record: SaleOrderDetailRequest, afterSaleType: AfterSalesBusinessType) => {
      setLoading(true);
      //检查当前是否是换货类型
      if (afterSaleType === AfterSalesBusinessType.换货) {
        Modal.confirm({
          title: '提示',
          content: (
            <Typography.Text>
              您正在移除商品 【{record?.goodsName}】
              ，将会同步删除该明细关联的退货/换货明细项，请谨慎操作。
            </Typography.Text>
          ),
          onOk: async () => {
            //寻找相同的原单明细
            const ids = value
              .filter(
                (el) => el.saleOrderDetailId === record?.saleOrderDetailId,
              )
              .map((el) => el.id);
            const res = await deleteDetailGoods({
              afterSaleOrderIdList: [id],
              afterSaleOrderDetailIdList: ids,
            });
            if (res.success) {
              msgSuccess('删除成功');
              refreshGoodsList?.();
            }
          },
        });
      } else {
        Modal.confirm({
          title: '提示',
          content: (
            <Typography.Text>
              您正在移除商品 【{record?.goodsName}】 ，请谨慎操作。
            </Typography.Text>
          ),
          onOk: async () => {
            const res = await deleteDetailGoods({
              afterSaleOrderIdList: [id],
              afterSaleOrderDetailIdList: record?.id ? [record?.id] : undefined,
            });
            if (res.success) {
              msgSuccess('删除成功');
              refreshGoodsList?.();
            }
          },
        });
      }

      setLoading(false);
      setLoading(true);
    },
    [deleteDetailGoods, value, id, refreshGoodsList],
  );

  //修改商品信息
  const onChangeGoodsInfo = useCallback(
    async (
      e: React.FocusEvent<HTMLInputElement>,
      currentRow: AfterSaleOrderCreateUpdateDetailRequest,
    ) => {
      const { value: inputValue, id: filed } = e.target;
      const newValue = inputValue.replace(/[^\d.]/g, '');
      setLoading(true);
      const currentData = value.find((el) => el.filed === currentRow.filed);
      if (Number(newValue) === currentData?.[filed]) {
        return;
      }

      if (filed && currentData) {
        if (filed === 'amount') {
          await onChangeAmount({
            afterSaleOrderIdList: [id],
            afterSaleOrderDetailIdList: [currentRow?.id],
            amount: Number(newValue) || 0,
          });
        }
        if (filed === 'applyNum') {
          await onChangeApplyNum({
            afterSaleOrderIdList: [id],
            afterSaleOrderDetailIdList: [currentRow?.id],
            applyNum: formatApplyNumber(Number(newValue) || 0),
          });
        }

        setLoading(false);
        onReload?.();
      }
    },
    [value, onChangeAmount, id, onReload, onChangeApplyNum],
  );
  return {
    onSelectedGoodsOrGoods,
    onDeleteGoodsInfo,
    onChangeGoodsInfo,
    loading,
    refreshGoodsList,
    onExchangedGoodsOrGoods,
  };
};
