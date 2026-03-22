import { BillTypeEnum } from '@slt/utils';
import { useCalculationPricePurchase } from './useCalculationPricePurchase';
import { useCalculationPriceSale } from './useCalculationPriceSale';
import type {
  CalculationPriceProps,
  CalculationPricePurchaseProps,
  CalculationPriceSaleProps,
} from '../types';
import { useOpenTaxRate } from '@/store/system';

/**计算逻辑：
 * 1、采购类单据：采购入库单、采购退货单、采购订单;
 * 2、销售类单据：销售出库单、销售退货单;
 */
export function useCalculationPrice(
  props: CalculationPriceProps & {
    billType: Extract<
      BillTypeEnum,
      | BillTypeEnum.采购订单
      | BillTypeEnum.采购入库单
      | BillTypeEnum.采购退货单
      | BillTypeEnum.库存调价单
    >;
  },
): CalculationPricePurchaseProps;

export function useCalculationPrice(
  props: CalculationPriceProps & {
    billType: BillTypeEnum.销售出库单 | BillTypeEnum.销售退货单;
  },
): CalculationPriceSaleProps;

export function useCalculationPrice(
  props: CalculationPriceProps,
): CalculationPricePurchaseProps | CalculationPriceSaleProps {
  const { billType } = props;

  const openTaxRate = useOpenTaxRate();

  /** 采购类单据 */
  const calcFormulaPurchase = useCalculationPricePurchase({
    ...props,
    openTaxRate,
  });

  /** 销售类单据 */
  const calcFormulaSale = useCalculationPriceSale({
    ...props,
    openTaxRate,
  });

  return [BillTypeEnum.销售出库单, BillTypeEnum.销售退货单].includes(billType)
    ? calcFormulaSale
    : calcFormulaPurchase;
}
