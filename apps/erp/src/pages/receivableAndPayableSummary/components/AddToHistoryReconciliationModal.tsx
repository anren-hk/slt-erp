import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { statementStatusClassMap } from '@/pages/statement/utils/constants';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Modal,
  QuestionCircleOutlined,
  Tag,
  Tooltip,
  Typography,
  msgError,
  msgInfo,
  msgSuccess,
  type ModalRef,
  type TableColumnType,
} from '@slt/base-ui';
import { formatDateAndTime } from '@slt/base-utils';
import {
  BizTable,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  statementAddDetail,
  statementCustomerQueryPage,
  statementSupplierQueryPage,
  type RequestBasicReconciliationQueryData,
  type ResponseReconciliationData,
  type StatementListVO,
} from '@slt/services';
import { PLACEHOLDER, StatementBillStatusType } from '@slt/utils';
import { useCallback, useMemo, useRef } from 'react';

type Props = {
  type: 'client' | 'provider';
  searchData?: RequestBasicReconciliationQueryData;
  tableRef: React.RefObject<BizTableRef<ResponseReconciliationData>>;
};

/** 客户/供应商对账-添加到历史对账单 */
export const AddToHistoryReconciliationModal = (props: Props) => {
  const { type, tableRef, searchData } = props;
  const { customerIds } = searchData || {};

  const modalTableRef = useRef<BizTableRef<StatementListVO>>(null);
  const modalRef = useRef<ModalRef>(null);
  const { openTab } = useOpenTab();

  const { mutate: addDetail, isMutating } = useMutation(statementAddDetail);

  const isClient = useMemo(() => type === 'client', [type]);
  const receiveText = useMemo(() => (isClient ? '收' : '付'), [isClient]);
  const addAuthId = useMemo(() => {
    return isClient
      ? authIdsMap.clientReconciliation.addToHistoryReconciliation
      : authIdsMap.providerReconciliation.addToHistoryReconciliation;
  }, [isClient]);

  const toStatementDetailPage = useCallback(
    (id: string) => {
      const route = isClient
        ? routerMap.clientStatementDetail.route
        : routerMap.supplierStatementDetail.route;
      openTab(route, {
        search: { statementId: id },
      });
    },
    [isClient, openTab],
  );

  const searchColumns = useMemo(
    (): QueryFormListItem[] => [
      {
        type: 'rangePicker',
        key: 'statementTime',
        formItemProps: {
          label: '对账时间范围',
          name: 'statementTime',
        },
        fieldProps: {
          placeholder: '请选择',
          needMinDate: true,
          fieldNames: {
            start: 'statementStartTime',
            end: 'statementEndTime',
          },
          startFormat: 'YYYY-MM-DD 00:00:00',
          endFormat: 'YYYY-MM-DD 23:59:59',
        },
      },
      {
        type: 'input',
        key: 'statementNos',
        formItemProps: {
          label: '对账单号',
          name: 'statementNos',
        },
        fieldProps: {},
      },
    ],
    [],
  );

  const columns = useMemo(
    (): TableColumnType<StatementListVO>[] => [
      {
        key: 'statementNo',
        title: '账单号',
        render: (_, record) => {
          return (
            <Typography.Link onClick={() => toStatementDetailPage(record.id)}>
              {record.statementNo}
            </Typography.Link>
          );
        },
      },
      {
        key: 'statementStatus',
        title: '账单状态',
        render: (value: number) => {
          const text = StatementBillStatusType[value];
          if (!text) {
            return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
          }

          const color =
            statementStatusClassMap[
              value as keyof typeof statementStatusClassMap
            ];
          return <Tag color={color}>{text}</Tag>;
        },
      },
      {
        key: 'statementTime',
        title: '对账时间范围',
        width: 200,
        render: (_, record) => {
          const { statementStartTime: start = '', statementEndTime: end = '' } =
            record;
          return start && end ? (
            <Typography.Text>{`${formatDateAndTime(start, 'YMD')}~${formatDateAndTime(end, 'YMD')}`}</Typography.Text>
          ) : (
            PLACEHOLDER
          );
        },
      },
      {
        key: 'merchantName',
        title: `${isClient ? '客户' : '供应商'}名称`,
      },
      {
        key: 'billsCount',
        title: '单据总数',
      },
      {
        key: 'goodsCount',
        title: '商品总数',
      },
      {
        key: 'originPayableAmount',
        title: `原应${receiveText}金额`,
        render: (_, record) => {
          const { totalPayableAmount = 0, adjustAmount = 0 } = record;
          const totalAmount = Number(totalPayableAmount) || 0;
          const amount = Number(adjustAmount) || 0;

          return (totalAmount - amount).toFixed(2);
        },
      },
      {
        key: 'adjustAmount',
        title: '调账金额',
      },
      {
        key: 'totalPayableAmount',
        title: `调账后应${receiveText}金额`,
      },
    ],
    [isClient, receiveText, toStatementDetailPage],
  );

  const handleBeforeTrigger = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    if (!selectedRows.length) {
      msgInfo('请先勾选数据');
      return false;
    }

    const allNotToAdd = selectedRows.every(
      (r) => !!r.settlementStatus || !!r.statementStatus,
    );
    if (allNotToAdd) {
      msgError('无对账状态=未完成且未生成过对账单的单据，请重新选择');
      return false;
    }

    return true;
  }, [tableRef]);

  const handleOk = useCallback(async () => {
    const modalTableSelectedRows =
      modalTableRef.current?.getSelectedRows().selectedRows || [];
    if (!modalTableSelectedRows.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const financeStatementId = modalTableSelectedRows[0]?.id ?? '';

    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    const validRows = selectedRows.filter(
      (r) => !r.settlementStatus && !r.statementStatus,
    );

    const params = {
      financeStatementId,
      contrastBillIds: validRows.map((r) => r.id),
    };
    const res = await addDetail(params);
    if (res.success) {
      modalRef.current?.onClose();
      tableRef.current?.reload();
      if (validRows.length < selectedRows.length) {
        msgInfo(
          '已过滤不符合条件的单据（对账状态=已完成或是否生成账单=已生成）',
        );
      } else {
        msgSuccess('添加成功');
      }

      toStatementDetailPage(financeStatementId);
    }
  }, [addDetail, toStatementDetailPage, tableRef]);

  return (
    <Modal
      ref={modalRef}
      title="添加单据到历史对账单"
      type="edit"
      size="xl"
      fixedMaxHeight
      tableId="1749543974"
      confirmLoading={isMutating}
      trigger={
        <Button authId={addAuthId}>
          添加到历史对账单
          <Tooltip title="使用场景：在已生成的对账单中添加遗漏单据或对账期间内新增的单据">
            <QuestionCircleOutlined />
          </Tooltip>
        </Button>
      }
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <BizTable
        requestConfig={{
          extraParams: {
            merchantId: customerIds?.[0],
            statementStatusList: [StatementBillStatusType.待核实],
          },
          api: isClient
            ? statementCustomerQueryPage
            : statementSupplierQueryPage,
          beforeData: {
            beforeSearchData: (params) => {
              const { statementNos = [], ...restParams } = params;
              return {
                ...restParams,
                statementNos: Array.isArray(statementNos)
                  ? statementNos
                  : [statementNos],
              };
            },
          },
        }}
        search={{
          searchColumns,
          proportion: 3,
        }}
        table={{
          id: '1749543974',
          rowKey: 'id',
          columns,
          tableRef: modalTableRef,
          rowSelection: {
            type: 'radio',
          },
        }}
      />
    </Modal>
  );
};
