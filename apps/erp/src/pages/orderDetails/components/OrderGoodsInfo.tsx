import { Divider, Flex, Typography, Form, SysTooltip } from '@slt/base-ui';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { correctNumPrecision, retainNumberTwoDecimal } from '@slt/base-utils';
import type { SaleOrderDetailRequest } from '@slt/services';

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <Flex gap={24} className="w-1/4">
    <Typography.Text type="secondary" className="w-[90px] text-right">
      {label}
    </Typography.Text>
    <Typography.Text className="font-bold">{value}</Typography.Text>
  </Flex>
);

// types.ts

export interface OrderGoodsInfoDTO {
  refundNumber: number;
  totalAmount: number;
  totalQuantity?: number;
  shippingFee?: number;
  discount?: number;
  buyerPayment?: number;
  sellerReceipt?: number;
  totalCount?: number;
  shopDiscountAmountDiscount?: number;
  platformDiscountAmountDiscount?: number;
}

export const OrderGoodsInfo = (props: { postAmount: number | string }) => {
  const { postAmount } = props;
  const form = Form.useFormInstance();
  const dataSource = Form.useWatch(
    'saleOrderDetailVoList',
    form,
  ) as SaleOrderDetailRequest[];
  const getDetailCalcNumber = useMemo((): OrderGoodsInfoDTO => {
    if (!dataSource) {
      return {
        refundNumber: 0,
        totalAmount: 0,
        shippingFee: 0,
        discount: 0,
        buyerPayment: 0,
        sellerReceipt: 0,
        platformDiscountAmountDiscount: 0,
        shopDiscountAmountDiscount: 0,
      };
    }

    const initialAccumulator: OrderGoodsInfoDTO = {
      refundNumber: 0,
      totalAmount: 0,
      shippingFee: Number(postAmount),
      discount: 0,
      buyerPayment: 0,
      sellerReceipt: 0,
      platformDiscountAmountDiscount: 0,
      shopDiscountAmountDiscount: 0,
    };
    const result = dataSource.reduce((acc, item) => {
      const goodsNum = item?.goodsNum || 0;
      const sellerActualReceiveAmount = Number(item?.totalAmount) || 0;
      const price = item?.price || 0;
      const shopDiscountAmount = item?.shopDiscountAmount || 0;
      const platformDiscountAmount = item?.platformDiscountAmount || 0;
      /** 商品总数*/
      acc.totalCount = retainNumberTwoDecimal(
        correctNumPrecision(Number(acc?.totalCount || 0) + goodsNum),
      );
      /** 已发货数量*/
      acc.refundNumber =
        item?.refundStatus === 2
          ? retainNumberTwoDecimal(
              correctNumPrecision(Number(acc.refundNumber) + goodsNum) || 0,
            )
          : acc.refundNumber;

      /** 总金额*/
      ((acc.totalAmount =
        Number(acc.totalAmount) + sellerActualReceiveAmount || 0),
        /** 总运费 */
        (acc.shippingFee = Number(postAmount) || 0));

      /** 平台总优惠*/
      acc.discount =
        (acc.discount || 0) +
        Number(shopDiscountAmount || 0) +
        Number(platformDiscountAmount || 0);

      /** 店铺优惠*/
      acc.shopDiscountAmountDiscount =
        (acc.shopDiscountAmountDiscount || 0) +
          Number(shopDiscountAmount || 0) || 0;
      /** 平台优惠*/
      acc.platformDiscountAmountDiscount =
        (acc.platformDiscountAmountDiscount || 0) +
          Number(platformDiscountAmount || 0) || 0;

      return {
        ...acc,
        refundNumber: retainNumberTwoDecimal(acc.refundNumber),
        totalAmount: retainNumberTwoDecimal(acc.totalAmount),
        shippingFee: retainNumberTwoDecimal(acc.shippingFee),
        discount: retainNumberTwoDecimal(acc.discount),
        platformDiscountAmountDiscount: retainNumberTwoDecimal(
          acc.platformDiscountAmountDiscount,
        ),
        shopDiscountAmountDiscount: retainNumberTwoDecimal(
          acc.shopDiscountAmountDiscount,
        ),
      };
    }, initialAccumulator);
    /** 商家实收=商品销售金额+运费 */
    result.sellerReceipt = retainNumberTwoDecimal(
      result.totalAmount + (result.shippingFee || 0),
    );

    /** 买家实付=商家实收-平台优惠*/
    result.buyerPayment = retainNumberTwoDecimal(
      result.sellerReceipt - (result.platformDiscountAmountDiscount || 0),
    );
    return result;
  }, [dataSource, postAmount]);

  return (
    <>
      <Flex justify="flex-end">
        <InfoRow
          label="商品总数量"
          value={getDetailCalcNumber?.totalCount || 0}
        />
        <InfoRow label="商品总金额" value={getDetailCalcNumber?.totalAmount} />
      </Flex>
      <Flex justify="flex-end">
        <InfoRow
          label="退款成功数量"
          value={getDetailCalcNumber?.refundNumber}
        />
        <InfoRow label="运费" value={getDetailCalcNumber?.shippingFee} />
      </Flex>
      <Flex justify="flex-end">
        <InfoRow
          label="优惠"
          value={
            <Flex gap={4}>
              ¥ {getDetailCalcNumber?.discount}
              <SysTooltip
                placement="top"
                color="white"
                className="token.text-[rgba(0, 0, 0, 0.45)]"
                title={
                  <Flex className="w-[100%]" vertical>
                    <Flex gap={24}>
                      <Typography.Text type="secondary">
                        店铺优惠
                      </Typography.Text>
                      <Typography.Text className="font-bold">
                        {`￥ ${
                          getDetailCalcNumber?.shopDiscountAmountDiscount || 0
                        }`}
                      </Typography.Text>
                    </Flex>
                    <Flex gap={24}>
                      <Typography.Text type="secondary">
                        平台优惠
                      </Typography.Text>
                      <Typography.Text className="font-bold">
                        {`￥ ${
                          getDetailCalcNumber?.platformDiscountAmountDiscount ||
                          0
                        }`}
                      </Typography.Text>
                    </Flex>
                  </Flex>
                }
              />
            </Flex>
          }
        />
      </Flex>
      <Divider className="my-xxs ml-[50%] w-1/2 min-w-[50%]" />
      <Flex justify="flex-end">
        <InfoRow label="买家实付" value={getDetailCalcNumber?.buyerPayment} />
      </Flex>
      <Flex justify="flex-end">
        <InfoRow label="商家实收" value={getDetailCalcNumber?.sellerReceipt} />
      </Flex>
    </>
  );
};
