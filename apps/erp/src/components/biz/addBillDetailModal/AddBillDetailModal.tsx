import {
  Form,
  LinkButton,
  Modal,
  msgInfo,
  Typography,
  type ModalProps,
  type ModalRef,
  type NewFormInstance,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  BizTable,
  type BizTableColumnType,
  type BizTableProps,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useCallback, useMemo, useRef } from 'react';
import type { YTRequest } from '@slt/net';

type Props<T extends CommonRecord, P extends CommonRecord> = {
  /** 主题。默认：单据 */
  themeTitle?: string;
  /** 同时作为弹窗的tableId和bizTable的id */
  tableId: string;
  echoData?: T[];
  request: ((data?: P) => YTRequest<T>) | YTRequest<T>;
  columns?: BizTableColumnType<T>[];
  searchColumns?: QueryFormListItem[];
  onOk: (selectedRows?: T[]) => void;
  modalProps?: Partial<ModalProps>;
  bizTableProps?: Partial<BizTableProps<T, P>>;
  rowKey?: string;
  /** 能选择的单据数 */
  canSelectNum?: number;
  /** 超过能选择的单据数后的提示文案 */
  exceedTip?: string;
};

/**
 * @Desc: 添加单据详情弹窗
 * @author 安仁
 * @date 2025-10-29
 */
export const AddBillDetailModal = <
  T extends CommonRecord,
  P extends CommonRecord,
>(
  props: Props<T, P>,
) => {
  const {
    themeTitle = '单据',
    tableId,
    echoData = [],
    request,
    columns = [],
    searchColumns = [],
    onOk: onOkFromProps,
    canSelectNum,
    exceedTip = '超过了能选择的单据数，请重新选择',
    modalProps,
    bizTableProps,
    rowKey = 'id',
  } = props;
  const { requestConfig, ...restBizTableProps } = bizTableProps || {};
  const { beforeData, ...resetRequestConfig } = requestConfig || {};
  const { beforeSearchData, ...restBeforeData } = beforeData || {};

  const [form] = Form.useForm<P>();
  const tableRef = useRef<BizTableRef<T>>(null);
  const modalRef = useRef<ModalRef>(null);

  const echoDataIdArr = useMemo(() => {
    return echoData
      ?.map((item) => item[rowKey])
      .filter(Boolean)
      .join(',');
  }, [echoData, rowKey]);

  const handleAddBillBeforeOk = useCallback(
    (selectedRows: T[], close: () => void) => {
      if (!canSelectNum) {
        onOkFromProps(selectedRows);
        close();
        return;
      }
      if (echoData.length + selectedRows.length > canSelectNum) {
        Modal.confirm({
          title: '提示',
          content: (
            <div>
              <Typography.Text>{exceedTip}</Typography.Text>
              <br />
              <Typography.Text type="secondary">
                注：也可取消后重新手工勾选单据
              </Typography.Text>
            </div>
          ),
          onOk: () => {
            const result = selectedRows.slice(
              0,
              canSelectNum - echoData.length,
            );
            onOkFromProps(result);
            close();
          },
        });
      } else {
        onOkFromProps(selectedRows);
        close();
      }
    },
    [onOkFromProps, exceedTip, canSelectNum, echoData],
  );

  const resetForm = useCallback(() => {
    const modalForm =
      (bizTableProps?.search?.form as unknown as NewFormInstance<P>) ?? form;
    modalForm.resetFields();
  }, [bizTableProps?.search?.form, form]);

  const onOk = useCallback(
    (close: () => void) => {
      const selectedRows = tableRef.current?.getSelectedRows()?.selectedRows;
      if (!selectedRows?.length) {
        msgInfo(`请先选${themeTitle}`);
        return;
      }
      if (!canSelectNum) {
        onOkFromProps(selectedRows);
        close();
        resetForm();
      }

      handleAddBillBeforeOk(selectedRows, close);
      resetForm();
    },
    [onOkFromProps, themeTitle, canSelectNum, handleAddBillBeforeOk, resetForm],
  );

  return (
    <Modal
      type="edit"
      title={`添加${themeTitle}`}
      size="xl"
      ref={modalRef}
      destroyOnClose
      fixedMaxHeight
      tableId={tableId}
      trigger={<LinkButton sceneType="add">添加{themeTitle}</LinkButton>}
      onOk={onOk}
      onCancel={() => resetForm()}
      {...modalProps}
    >
      <BizTable<T, P>
        isTableFullScreen={false}
        {...restBizTableProps}
        table={{
          id: tableId,
          columns,
          rowKey,
          tableRef,
          rowSelection: {
            getCheckboxProps: (record: CommonRecord) => {
              const isChecked = echoDataIdArr?.includes(record[rowKey]);
              return {
                disabled: isChecked,
                indeterminate: isChecked,
              };
            },
          },
          ...bizTableProps?.table,
        }}
        search={{
          searchColumns,
          proportion: 3,
          form,
          ...bizTableProps?.search,
        }}
        requestConfig={{
          api: request,
          beforeData: {
            beforeSearchData: (baseParams) => {
              const params = beforeSearchData?.(baseParams) || baseParams;
              const newParams = {
                ...params,
                // excludeBillIdList: echoData.map((item) => item[rowKey]),
              };
              return newParams;
            },
            ...restBeforeData,
          },
          ...resetRequestConfig,
        }}
      />
    </Modal>
  );
};
