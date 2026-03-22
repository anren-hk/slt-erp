import {
  Button,
  Flex,
  Form,
  Modal,
  Typography,
  msgInfo,
  msgSuccess,
  msgWarn,
} from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  financeAdjustAccountBatchDelete,
  financeAdjustAccountQueryOrderList,
  type FinanceAdjustAccountQueryOrderListDTO,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { getColumns, getSearchColumns } from './columns';
import { defaultDateFormat, type CommonRecord } from '@slt/base-utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  BillBusinessType,
  BillTypeEnum,
  FinanceBillStatusType,
  getDateTimeRangesMap,
} from '@slt/utils';
import { authIdsMap } from '@/constants/authIds';
import { useMutation } from '@slt/net-query';
import { useTabRefresh } from '@/hooks/useTabRefresh';

/** 调账单 */
const AdjustmentBillList = () => {
  const { openTab } = useOpenTab();
  const tableRef =
    useRef<BizTableRef<FinanceAdjustAccountQueryOrderListDTO>>(null);

  const [form] = Form.useForm<CommonRecord>();
  const formBusinessType = Form.useWatch('businessType', form);

  const [totalAmount, setTotalAmount] = useState('0.00');

  const { mutate: batchDeleteDraft } = useMutation(
    financeAdjustAccountBatchDelete,
  );

  const toDetailPage = useCallback(
    (id: string) => {
      openTab(routerMap.adjustmentBillDetail.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const toAddPage = useCallback(() => {
    openTab(routerMap.adjustmentBillAdd.route);
  }, [openTab]);

  const handleBatchDeleteDraft = useCallback(async () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    if (!selectedRows.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const idList = selectedRows
      .filter((r) => r.billStatus === FinanceBillStatusType['草稿'])
      .map((r) => r.id);

    if (!idList.length) {
      msgWarn('过滤后无可操作数据，请重新选择');
      return;
    }

    Modal.confirm({
      title: '提示',
      content: (
        <>
          <div>是否确认删除所选数据</div>
          <Typography.Text type="secondary">
            注：删除时会自动过滤单据状态=已确认的单据
          </Typography.Text>
        </>
      ),
      onOk: () => {
        return new Promise((resolve, reject) => {
          batchDeleteDraft({ idList }).then((res) => {
            if (res.success) {
              msgSuccess('删除成功');
              tableRef.current?.reload();
              resolve(true);
            } else {
              reject();
            }
          });
        });
      },
    });
  }, [batchDeleteDraft]);

  const columns = useMemo(
    () => getColumns({ tableRef, toDetailPage }),
    [toDetailPage],
  );

  const searchColumns = useMemo(() => getSearchColumns(), []);

  const initialValues = useMemo(() => {
    const last7Days = getDateTimeRangesMap().last7Days;

    return {
      billDateTime: last7Days,
      billDateTimeStart: last7Days[0].format(defaultDateFormat.time),
      billDateTimeEnd: last7Days[1].format(defaultDateFormat.time),
    };
  }, []);

  const leftToolbar = useMemo(
    () => (
      <Flex gap={8}>
        <Button
          type="primary"
          authId={authIdsMap.adjustmentBill.add}
          onClick={toAddPage}
        >
          新增
        </Button>
        <Button
          authId={authIdsMap.adjustmentBill.deleteDraft}
          onClick={handleBatchDeleteDraft}
        >
          批量删除草稿
        </Button>
      </Flex>
    ),
    [handleBatchDeleteDraft, toAddPage],
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  return (
    <Flex vertical className="h-full w-full">
      <BizTable
        requestConfig={{
          extraParams: { billType: BillTypeEnum['调账单'] },
          api: financeAdjustAccountQueryOrderList,
          transformTableData: (data) => {
            setTotalAmount(data?.totalAmount ?? '0.00');
            return data.pageVO;
          },
        }}
        search={{
          form,
          searchColumns,
          initialValues,
        }}
        table={{
          id: '1749543974',
          rowKey: 'id',
          columns,
          tableRef,
          wrapperClassName: 'px-xs',
          rowSelection: {
            type: 'checkbox',
          },
        }}
        toolbar={{
          left: leftToolbar,
        }}
        summaryData={{ amount: totalAmount }}
      />
    </Flex>
  );
};

export default AdjustmentBillList;
