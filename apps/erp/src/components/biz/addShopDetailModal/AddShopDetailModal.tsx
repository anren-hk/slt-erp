import {
  Form,
  LinkButton,
  Modal,
  msgInfo,
  type ModalProps,
  type ModalRef,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  BizTable,
  type BizTableColumnType,
  type BizTableProps,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { basicQueryShopList } from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import type { YTRequest } from '@slt/net';
import { defaultSearchColumns, defaultTableColumns } from './columns';

type Props<T extends CommonRecord, P extends CommonRecord> = {
  echoData?: T[];
  request?: ((data?: P) => YTRequest<T>) | YTRequest<T>;
  columns?: BizTableColumnType<T>[];
  searchColumns?: QueryFormListItem[];
  onOk: (selectedRows?: T[]) => void;
  modalProps?: Partial<ModalProps>;
  bizTableProps?: Partial<BizTableProps<T, P>>;
  /** 表格中rowKey对应的字段 */
  echoDataRowKey?: string;
  rowKey?: string;
};

/**
 * @Desc: 添加店铺详情弹窗
 * @author 安仁
 * @date 2025-10-29
 */
export const AddShopDetailModal = <
  T extends CommonRecord,
  P extends CommonRecord,
>(
  props: Props<T, P>,
) => {
  const {
    echoData = [],
    request = basicQueryShopList({}) as YTRequest<T>,
    columns = defaultTableColumns as BizTableColumnType<T>[],
    searchColumns = defaultSearchColumns,
    onOk: onOkFromProps,
    modalProps,
    bizTableProps,
    echoDataRowKey,
    rowKey = 'id',
  } = props;

  const [form] = Form.useForm<P>();

  const tableRef = useRef<BizTableRef<T>>(null);

  const modalRef = useRef<ModalRef>(null);

  const echoDataIdArr = useMemo(() => {
    return echoData
      ?.map((item) => item[echoDataRowKey ?? rowKey])
      .filter(Boolean)
      .join(',');
  }, [echoData, rowKey, echoDataRowKey]);

  const onOk = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows()?.selectedRows;
    if (selectedRows?.length) {
      onOkFromProps(selectedRows);
      modalRef?.current?.onClose();
    } else {
      msgInfo('请先选择铺');
    }
  }, [onOkFromProps]);

  return (
    <Modal
      type="edit"
      title="添加店铺"
      size="xl"
      ref={modalRef}
      destroyOnClose
      fixedMaxHeight
      tableId="1761636363972"
      trigger={<LinkButton sceneType="add">添加店铺</LinkButton>}
      onOk={onOk}
      {...modalProps}
    >
      <BizTable<T, P>
        isTableFullScreen={false}
        {...bizTableProps}
        table={{
          id: '1761636363972',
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
            beforeSearchData: (params) => {
              const newParams = {
                ...params,
                excludeShopIdList: echoData.map(
                  (item) => item[echoDataRowKey ?? rowKey],
                ),
              };
              return newParams;
            },
          },
          ...bizTableProps?.requestConfig,
        }}
      />
    </Modal>
  );
};
