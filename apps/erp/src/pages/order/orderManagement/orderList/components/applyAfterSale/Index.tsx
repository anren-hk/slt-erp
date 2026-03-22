import {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useCallback,
} from 'react';
import { Modal, msgWarn, Typography } from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OrderStatus } from '../../../constants';
import { omsSaleOrderListDetail, type SaleOrderPageDTO } from '@slt/services';
import { columns } from './columns';
import { MAX_PAGE_SIZE } from '@slt/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';
import type { IProps } from './types';

export interface ApplyAfterSaleRef {
  show: (rows?: SaleOrderPageDTO[]) => void;
}

/***
 * @module 订单直接申请售后
 */
const ApplyAfterSale = forwardRef<ApplyAfterSaleRef, IProps>((props, ref) => {
  const { tableRef, hideTrigger } = props;
  const tableId = 'applyAfterSaleDetailTable';
  const [open, setOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<SaleOrderPageDTO[]>([]);
  const afterSaleBillRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();

  const show = useCallback(
    (rows?: SaleOrderPageDTO[]) => {
      let finalRows = rows;
      if (!finalRows) {
        finalRows = tableRef?.current?.getSelectedRows().selectedRows || [];
      }

      //所选是否为已发货
      if (
        finalRows.length === 0 ||
        finalRows.length > 1 ||
        OrderStatus.Delivered !== (finalRows[0]?.orderStatus as OrderStatus)
      ) {
        msgWarn('只能勾选一个已发货订单操作');
        return;
      }

      setSelectedRows(finalRows);
      setOpen(true);
    },
    [tableRef],
  );

  useImperativeHandle(ref, () => ({
    show,
  }));

  return (
    <>
      {!hideTrigger ? (
        <Typography.Link
          authId={authIdsMap.order.applyAfterSale}
          onClick={() => show()}
        >
          申请售后
        </Typography.Link>
      ) : null}
      {open ? (
        <Modal
          type="edit"
          size="xl"
          title="售后申请"
          open={open}
          onOk={() => {
            const { selectedRows: afterSaleRows = [] } =
              afterSaleBillRef.current?.getSelectedRows() || {};
            if (afterSaleRows.length === 0) {
              msgWarn('请选择售后商品');
              return;
            }

            openTab(routerMap.afterSaleOrderAdd.route, {
              tabSearch: {
                selectSaleOrder: selectedRows,
                selectGoods: afterSaleRows,
              },
            });

            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        >
          <BizTable
            search={false}
            showRowIndex
            requestConfig={{
              extraParams: {
                saleOrderId: selectedRows[0]?.id,
              },
              api: omsSaleOrderListDetail,
              transformTableData: (data) => {
                return {
                  list: data,
                };
              },
            }}
            table={{
              id: tableId,
              rowKey: 'id',
              columns,
              tableRef: afterSaleBillRef,
              rowSelection: {
                type: 'checkbox',
              },
              scroll: {
                y: 400,
              },
              pagination: false,
            }}
          />
        </Modal>
      ) : null}
    </>
  );
});

export default ApplyAfterSale;
