import { useState } from 'react';
import { useDetailGoodsColumns } from './useDetailGoodsColumns';
import { useDetailAddGoods } from './useSaleDetailGoodsLogics';
import {
  Button,
  EditableTable,
  Flex,
  type EditableTableRef,
} from '@slt/base-ui';
import type { SaleOrderDetailRequest } from '@slt/services';
import type {
  OrderBillBusinessType,
  OrderSourceTypeEnum,
  PlatformTypeEnum,
  AfterSalesBusinessType,
} from '@slt/utils';

import type {
  OrderStatus,
  ReturnedStatus,
  AfterSaleDetailFormType,
} from '../type';
import { AddGoodsSkuFromOrderModal } from '../../components/selectOrderOrGoods';
import { AfterSaleOrderPermission } from '../../permission';

interface Props {
  value?: SaleOrderDetailRequest[];
  dataSource?: Record<string, any>[];
  editableTableRef: React.RefObject<EditableTableRef>;
  id: string;
  isEditAble?: boolean;
  onChange?: (value: SaleOrderDetailRequest[]) => void;
  isView?: boolean;
  srcChannel?: OrderSourceTypeEnum;
  platformType?: PlatformTypeEnum;
  businessType?: OrderBillBusinessType;
  returnStatus?: ReturnedStatus;
  afterSaleStatus?: OrderStatus;
  saleOrderId?: string;
  afterSaleType?: AfterSalesBusinessType;
  onReload?: () => void;
  formValues?: AfterSaleDetailFormType;
}

export const OrderGoodsTable = (props: Props) => {
  const {
    id,
    onChange,
    editableTableRef,
    value = [],
    isEditAble,
    srcChannel,
    platformType,
    afterSaleType,
    returnStatus,
    afterSaleStatus,
    saleOrderId,
    isView = false,
    onReload,
    businessType,
    formValues,
  } = props;
  const [currentRow, setCurrentRow] = useState<SaleOrderDetailRequest | null>(
    null,
  );
  const { onSelectedGoodsOrGoods, loading, onExchangedGoodsOrGoods } =
    useDetailAddGoods({
      value,
      id,
      afterSaleType,
      saleOrderId,
      onChange,
      onReload,
    });
  const { columns } = useDetailGoodsColumns({
    createBusinessType: 1,
    saleOrderId: id,
    onChange,
    value,
    currentRow,
    onReload,
    isEditAble,
    srcChannel,
    platformType,
    afterSaleType: afterSaleType as AfterSalesBusinessType,
    returnStatus,
    afterSaleStatus,
    isView,
    businessType,
    onExchangedGoodsOrGoods,
    submitSupplier: formValues?.submitSupplier,
    supplierId: formValues?.supplierId,
    formValues: formValues,
  });
  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      {isEditAble && !isView ? (
        <Flex className="w-full gap-sm" justify="space-between">
          <Flex gap={8}>
            <AddGoodsSkuFromOrderModal
              title="选择订单商品"
              onSelectedGoodsChange={(v) => {
                onSelectedGoodsOrGoods(v);
              }}
              mainTableOptions={{
                show: false,
                defaultCheckedKeys: saleOrderId ? [saleOrderId] : [],
                rowSelectionType: 'radio',
              }}
              subTableOptions={{
                show: true,
                defaultCheckedKeys: value?.map(
                  (item) => item.saleOrderDetailId,
                ),
                rowSelectionType: 'checkbox',
              }}
              trigger={
                <Flex align="center" justify="center" className="h-full w-full">
                  <Button authId={AfterSaleOrderPermission.编辑}>
                    添加商品
                  </Button>
                </Flex>
              }
            />
          </Flex>
        </Flex>
      ) : null}
      <EditableTable
        columnsSetting={false}
        resizableHeader
        showIndex
        id="afterSaleOrderDetailsGoodsTable"
        rowKey="id"
        ref={editableTableRef}
        columns={columns}
        dataSource={value}
        loading={loading || false}
        pagination={false}
        onRow={(record) => {
          return {
            onClick: () => {
              setCurrentRow(record);
            },
          };
        }}
        scroll={{ y: 300, x: '100%' }}
        virtual={false}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        // handleSave={handleSave}
      />
    </Flex>
  );
};
