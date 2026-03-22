import { useMemo } from 'react';
import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';
import { Typography } from '@slt/base-ui';
import type {
  BasicGoodsPageSkuDTO,
  AfterSaleOrderCreateUpdateDetailRequest,
} from '@slt/services';
import type { OrderBillBusinessType } from '@slt/utils';
import { AfterSalesBusinessType } from '@slt/utils';
import { getSubmitText } from '../../../utils';
import { EnableGoodsEnum } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import { twMerge } from 'tailwind-merge';

interface IProps {
  editable?: boolean;
  onSelectedGoods: (list?: BasicGoodsPageSkuDTO[], id?: string) => void;
  record: AfterSaleOrderCreateUpdateDetailRequest;
  afterSaleType: AfterSalesBusinessType;
  businessType?: OrderBillBusinessType;
  className?: string;
  qiMenSupplierFlag?: boolean;
  goodsNumAttr?:
    | {
        showGoodsNumInput?: boolean;
        goodsNumFieldName?: string;
        goodsNumIsRequired?: boolean;
        onGoodsNumValidate?: (list: BasicGoodsPageSkuDTO[]) => boolean;
      }
    | undefined;
}

export const AfterSaleOrderExchangeGoods = (props: IProps) => {
  const {
    record,
    onSelectedGoods,
    afterSaleType,
    businessType,
    className,
    goodsNumAttr,
    editable = true,
    qiMenSupplierFlag = false,
  } = props;
  //判断是否为分校代销
  const isFD = getSubmitText(businessType)?.includes('saveAndPushSupplier');
  const distributionTypes = useMemo(() => {
    if (isFD && !qiMenSupplierFlag) {
      return [GoodsSkuDistributionType.分销];
    }
    return [GoodsSkuDistributionType.商品, GoodsSkuDistributionType.组合];
  }, [isFD, qiMenSupplierFlag]);
  return (
    <AddGoodsSkuModal
      key={`${isFD && !qiMenSupplierFlag}-${record?.id}`}
      title="商品选择"
      tableId="addAfterSaleBillAddEditGoodsInfoTable"
      goodsNumAttr={goodsNumAttr}
      distributionTypes={distributionTypes}
      selectionType={
        afterSaleType === AfterSalesBusinessType.换货 ? 'radio' : 'checkbox'
      }
      initialDistributionType={
        isFD && !qiMenSupplierFlag
          ? GoodsSkuDistributionType.分销
          : GoodsSkuDistributionType.商品
      }
      extraParams={{
        enable: EnableGoodsEnum.启用,
        ...(isFD && !qiMenSupplierFlag
          ? {
              supplierIds: [record?.supplierId],
              availability: [1],
            }
          : {}),
      }}
      trigger={(onClick) => {
        return (
          <Typography.Text
            className={twMerge('w-full', className)}
            ellipsis
            editable={
              (afterSaleType === AfterSalesBusinessType.补发 ||
                record?.afterSaleType === AfterSalesBusinessType.换货 ||
                afterSaleType === AfterSalesBusinessType.退货 ||
                afterSaleType === AfterSalesBusinessType.拒收退货) &&
              editable
                ? {
                    editing: false,
                    tooltip: '更换商品',
                    onStart: onClick,
                  }
                : false
            }
          >
            {record?.skuCode}
          </Typography.Text>
        );
      }}
      onOk={(list) => onSelectedGoods(list, record?.id)}
    />
  );
};
