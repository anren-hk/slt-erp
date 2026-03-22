import {
  Form,
  LinkButton,
  message,
  Modal,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useColumns } from './useColumns';
import { useSearchColumns } from './useSearchColumns';
import { getDateTimeRangesMap } from '@slt/utils';
import dayjs from 'dayjs';
import {
  basicFinanceContrastFindContrastRecordV2,
  type ResponsePayReceiveBillData,
} from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import { maxBillDetailNum } from '@/constants/bill';

type Props = {
  echoData?: CommonRecord[];
  customerIds?: string[];
  isPay?: boolean;
  billId?: string;
  onOk: (selectedRows?: CommonRecord[]) => void;
};

export const AddSettlementDetailModal = (props: Props) => {
  const {
    echoData = [],
    customerIds,
    isPay,
    billId,
    onOk: onOkFromProps,
  } = props;

  const isFirstRef = useRef<boolean>(true);
  const clientName = isPay ? '供应商' : '客户';

  const [form] = Form.useForm<CommonRecord>();

  const { columns } = useColumns({ clientName });

  const { searchColumns } = useSearchColumns({ form, isPay });

  const tableRef = useRef<BizTableRef<ResponsePayReceiveBillData>>(null);

  const modalRef = useRef<ModalRef>(null);

  const echoDataIdArr = useMemo(() => {
    return echoData?.map((item) => item.businessBillId).join(',');
  }, [echoData]);

  const onBeforeTrigger = useCallback(() => {
    if (!customerIds?.length) {
      message.warning(`请先选择${clientName}`);
      return false;
    }

    form.resetFields();
    return true;
  }, [clientName, customerIds?.length, form]);

  const beforeSearchData = useCallback(
    (param: CommonRecord) => {
      if (isFirstRef.current && echoData.length) {
        const params = {
          ...param,
          excludeIds: echoData.map((v) => v.businessBillId),
        };
        isFirstRef.current = false; // 修改 ref 的值，不会触发重新渲染
        return params;
      } else {
        return param;
      }
    },
    [echoData],
  );

  const onOk = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows()?.selectedRows;
    if (selectedRows?.length) {
      // 过滤超出800条限制的
      if (echoData.length + selectedRows.length > maxBillDetailNum) {
        Modal.confirm({
          title: '提示',
          content: (
            <div>
              <Typography.Text>
                结算明细一次最多支持结算{maxBillDetailNum}
                张单据，超过部分会自动过滤，是否继续
              </Typography.Text>
              <br />
              <Typography.Text type="secondary">
                注：也可取消后重新手工勾选单据
              </Typography.Text>
            </div>
          ),
          onOk: () => {
            const result = selectedRows.slice(
              0,
              maxBillDetailNum - echoData.length,
            );
            onOkFromProps(result);
            isFirstRef.current = true;
            modalRef?.current?.onClose();
          },
        });
      } else {
        onOkFromProps(selectedRows);
        isFirstRef.current = true;
        modalRef?.current?.onClose();
      }
    } else {
      message.warning('请先选择单据');
    }
  }, [echoData, onOkFromProps]);

  return (
    <Modal
      type="edit"
      title="添加单据"
      size="xl"
      ref={modalRef}
      destroyOnClose
      fixedMaxHeight
      tableId="1734332384401"
      trigger={<LinkButton sceneType="add">添加单据</LinkButton>}
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
      onCancel={() => (isFirstRef.current = true)}
    >
      <BizTable
        isTableFullScreen={false}
        table={{
          id: '1734332384401',
          virtual: true,
          columns,
          rowKey: 'id',
          tableRef,
          rowSelection: {
            getCheckboxProps: (record: CommonRecord) => {
              const isChecked = echoDataIdArr?.includes(record.id);
              return {
                disabled: isChecked,
                indeterminate: isChecked,
              };
            },
          },
        }}
        search={{
          searchColumns,
          proportion: 3,
          form,
          initialValues: {
            timeRange: getDateTimeRangesMap().last7Days,
            startTime: dayjs()
              .subtract(6, 'days')
              .startOf('day')
              .format('YYYY-MM-DD 00:00:00'),
            endTime: dayjs().format('YYYY-MM-DD 23:59:59'),
          },
        }}
        requestConfig={{
          api: basicFinanceContrastFindContrastRecordV2,
          extraParams: {
            queryType: isPay ? 2 : 1,
            billId,
            customerIds: customerIds,
          },
          beforeData: {
            beforeSearchData,
          },
        }}
      />
    </Modal>
  );
};
