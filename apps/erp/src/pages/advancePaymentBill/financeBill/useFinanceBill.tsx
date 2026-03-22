import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearch } from '@/store/system';
import {
  Flex,
  Form,
  Modal,
  Typography,
  msgError,
  msgSuccess,
  msgWarn,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  financeAdvanceFinanceBillBatchDelDraft,
  financeAdvanceFinanceBillDel,
  financeAdvanceFinanceBillDelCheck,
  type FinanceBillDTO,
  type FinanceBillSaveCheckErrorDTO,
} from '@slt/services';
import { BillTypeEnum, FinanceBillStatusType } from '@slt/utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Key,
} from 'react';
import { getDateInitValues } from './columns';
import type { FinanceBillProps } from './FinanceBill.types';

export const useFinanceBill = (props: FinanceBillProps) => {
  const { billType } = props;
  const isAdvancePayment = billType === BillTypeEnum.预付款单;
  const tableRef = useRef<BizTableRef<FinanceBillDTO>>(null);
  const { tabSearch, clear } = useTabSearch();

  const [selectedRows, setSelectedRows] = useState<FinanceBillDTO[]>([]);
  const [clickedRow, setClickedRow] = useState<FinanceBillDTO>();

  const { openTab } = useOpenTab();
  const [form] = Form.useForm<CommonRecord>();
  const { mutate: mutateBatchDelete } = useMutation(
    financeAdvanceFinanceBillBatchDelDraft,
  );
  const { mutate: delCheckRunAsync } = useMutation(
    financeAdvanceFinanceBillDelCheck,
  );
  const { mutate: delRunAsync } = useMutation(financeAdvanceFinanceBillDel);

  useTabRefresh({
    refreshFunc: () => {
      tableRef?.current?.reload();
    },
  });

  const handleReload = useCallback(async () => {
    setSelectedRows([]);
    await tableRef?.current?.reload();
  }, []);

  /** 跳转新增页 */
  const handleAddBill = useCallback(() => {
    if (isAdvancePayment) {
      openTab(routerMap.advancePaymentBillAdd.route);
    } else {
      openTab(routerMap.advanceReceivedBillAdd.route);
    }
  }, [isAdvancePayment, openTab]);

  /** 跳转编辑页 */
  const handleToEditPage = useCallback(
    (record: FinanceBillDTO) => {
      const search = { id: record.id };
      const route = isAdvancePayment
        ? routerMap.advancePaymentBillEdit.route
        : routerMap.advanceReceivedBillEdit.route;
      openTab(route, { search });
    },
    [isAdvancePayment, openTab],
  );

  /** 跳转详情页 */
  const handleToDetailPage = useCallback(
    (record: FinanceBillDTO) => {
      const search = { id: record.id };
      const route = isAdvancePayment
        ? routerMap.advancePaymentBillDetail.route
        : routerMap.advanceReceivedBillDetail.route;
      openTab(route, { search });
    },
    [isAdvancePayment, openTab],
  );

  /** 批量删除草稿 */
  const handleBatchDeleteDraft = useCallback(() => {
    if (!selectedRows.length) {
      msgWarn('请先勾选数据');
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
        const ids = selectedRows
          .filter((r) => r.billStatus === FinanceBillStatusType['草稿'])
          .map((r) => r.id || '');
        if (!ids.length) {
          msgWarn('过滤后无可操作数据，请重新选择');
          return;
        }

        return new Promise((resolve, reject) => {
          mutateBatchDelete({ idList: ids }).then((res) => {
            if (res.success) {
              msgSuccess('删除成功');
              resolve(true);
              handleReload();
            } else {
              reject();
            }
          });
        });
      },
    });
  }, [selectedRows, mutateBatchDelete, handleReload]);

  const handleDelCheckNoPass = useCallback(
    (list: FinanceBillSaveCheckErrorDTO[]) => {
      Modal.warn({
        title: '单据删除提示',
        width: 448,
        content: (
          <Flex vertical>
            <span>单据删除失败，原因如下</span>
            <Flex vertical gap={12} className="mt-sm">
              {list.map((item, idx) => {
                return (
                  <span key={idx}>
                    {idx + 1}、{item?.errorData?.errorMsg || ''}
                  </span>
                );
              })}
            </Flex>
          </Flex>
        ),
        okText: '确认',
      });
    },
    [],
  );

  /** 删除单据 */
  const handleSingleDelBill = useCallback(
    (id: string) => {
      delRunAsync({ id }).then((res) => {
        if (res.success) {
          msgSuccess('删除成功');
          handleReload();
        }
      });
    },
    [handleReload, delRunAsync],
  );

  /** 删除单据校验 */
  const handleSingleDelBillCheck = useCallback(
    (id: string) => {
      delCheckRunAsync({ id })
        .then((res) => {
          const { success, data } = res;
          if (success && data) {
            const { continues, limitedResultList: resultList = [] } = data;
            if (resultList.length) {
              // 返回删除失败的原因
              handleDelCheckNoPass(resultList);
            } else if (continues) {
              // 继续删除
              handleSingleDelBill(id);
            } else {
              msgError(`删除失败`);
            }
          }
        })
        .catch(() => {
          msgError(`删除失败`);
        });
    },
    [delCheckRunAsync, handleSingleDelBill, handleDelCheckNoPass],
  );

  const handleDelete = useCallback(
    (record: FinanceBillDTO) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认删除该数据',
        onOk: () => {
          return new Promise((resolve, reject) => {
            const { id = '', billStatus } = record;
            if (billStatus === FinanceBillStatusType['已确认']) {
              // 删除已确认的单据需要先check
              handleSingleDelBillCheck(id);
            } else {
              handleSingleDelBill(id);
            }

            resolve(true);
          });
        },
      });
    },
    [handleSingleDelBill, handleSingleDelBillCheck],
  );

  const handleCleanSelectedRows = useCallback(() => {
    setSelectedRows([]);
  }, []);

  const handleSelectedRows = useCallback((_: Key[], rows: FinanceBillDTO[]) => {
    setSelectedRows(rows);
  }, []);

  const handleClickRow = useCallback((record?: FinanceBillDTO) => {
    setClickedRow(record);
  }, []);

  const handleBeforeListReset = useCallback((data: CommonRecord[]) => {
    if (!data || data.length === 0) {
      setClickedRow(undefined);
      return;
    }

    setClickedRow(data?.[0]);
  }, []);

  const selectedRowKeys = useMemo(
    () => selectedRows.map((item) => item.id ?? ''),
    [selectedRows],
  );

  useEffect(() => {
    if (tabSearch?.refresh) {
      handleReload();
      clear();
    }
  }, [tabSearch, handleReload, clear]);

  const getExportParams = useCallback(() => {
    const param = getDateInitValues('billDateTime');
    const params = {
      queryCondition: {
        ...param,
        ...form.getFieldsValue(true),
        billType,
        billIdList: tableRef.current?.getSelectedRows().selectedRowKeys,
      },
    };

    return params;
  }, [form, billType]);

  return {
    form,
    isAdvancePayment,
    tableRef,
    selectedRowKeys,
    clickedRow,
    getExportParams,
    setSelectedRows,
    handleClickRow,
    handleAddBill,
    handleToDetailPage,
    handleBatchDeleteDraft,
    handleSelectedRows,
    handleDelete,
    handleToEditPage,
    handleReload,
    handleBeforeListReset,
    handleCleanSelectedRows,
  };
};
