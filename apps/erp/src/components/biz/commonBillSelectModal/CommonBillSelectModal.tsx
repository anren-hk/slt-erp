import {
  Button,
  LinkButton,
  Modal,
  msgInfo,
  type ModalProps,
  type TableColumnType,
  type TableProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type QueryFormListItem } from '@slt/biz-ui';
import type { YTRequest } from '@slt/net';
import type {
  BizTableRef,
  InternalRowSelection,
  TableRequestConfig,
} from '@slt/biz-ui';
import { useRef } from 'react';
import { defaultEmptySelectMessage } from '@slt/utils';

type CommonBillSelectModalProps<
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
> = {
  /** 弹窗title */
  modalTitle: string;
  /** 弹窗确认按钮文本 */
  modalOkText?: string;
  /** 触发弹窗的文本 */
  triggerText?: string;
  /** 触发弹窗的元素是否为按钮 */
  triggerIsBtn?: boolean;
  /** 请求api */
  request: ((data?: RequestParams) => YTRequest<DTO>) | YTRequest<DTO>;
  /** 额外参数 */
  extraParams?: Partial<RequestParams>;
  /** 查询表单列 */
  searchColumns: QueryFormListItem[];
  /** 表格列 */
  columns: TableColumnType<DTO>[];
  tableProps?: TableProps<DTO> & {
    rowSelection?: InternalRowSelection<DTO> | false;
    /** table外层包裹样式 */
    wrapperClassName?: string;
  };
  toolbar?: {
    left?: React.ReactNode;
    right?: React.ReactNode;
  };
  /** 点击确认按钮后需要回传数据的函数 */
  afterOk: (selectedRows: DTO[]) => void;
  requestConfig?: false | Partial<TableRequestConfig<DTO, RequestParams>>;
  modalProps?: Partial<ModalProps>;
};

export const CommonBillSelectModal = <
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
>(
  props: CommonBillSelectModalProps<DTO, RequestParams>,
) => {
  const {
    modalTitle,
    modalOkText = '确定',
    triggerText,
    triggerIsBtn = false,
    request,
    extraParams,
    searchColumns,
    columns,
    toolbar,
    tableProps,
    afterOk,
    requestConfig,
    modalProps,
  } = props;
  const tableRef = useRef<BizTableRef<DTO>>(null);
  const tableId = new Date().getTime() + '';

  const handleOk = (close: () => void) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows || selectedRows?.length === 0) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    afterOk(selectedRows);
    close();
  };

  return (
    <Modal
      tableId={tableId}
      title={modalTitle}
      fixedMaxHeight
      type="edit"
      okText={modalOkText}
      onOk={handleOk}
      size="xl"
      trigger={
        triggerIsBtn ? (
          <Button type="primary">{triggerText || modalTitle}</Button>
        ) : (
          <LinkButton sceneType="add">{triggerText || modalTitle}</LinkButton>
        )
      }
      {...modalProps}
    >
      <BizTable
        requestConfig={{
          api: request,
          extraParams,
          ...requestConfig,
        }}
        search={{
          searchColumns,
          proportion: 3,
        }}
        table={{
          id: tableId,
          columns,
          tableRef,
          rowKey: 'id',
          wrapperClassName: 'px-sm',
          rowSelection: {
            type: 'checkbox',
          },
          ...tableProps,
        }}
        toolbar={toolbar}
      />
    </Modal>
  );
};
