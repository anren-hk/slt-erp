import { Flex, Modal, msgWarn } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import clsx from 'clsx';
import {
  forwardRef,
  Fragment,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
} from 'react';
import { CrossPageSelectTable } from '../crossPageSelectTable/CrossPageSelectTable';
import { type CrossPageSelectTableRef } from '../crossPageSelectTable/types';
import { type BizTableProps, type TableRequestConfig } from '../table/types';
import { defaultFieldNames } from './constants';
import type { SelectionModalProps, SelectionModalRef } from './types';
import { dealWithSelectData } from './utils';

const SelectionModalComponent = <
  DataType extends CommonRecord,
  ParamsType extends CommonRecord = CommonRecord,
>(
  props: SelectionModalProps<DataType, ParamsType>,
  ref?: ForwardedRef<SelectionModalRef<DataType>>,
) => {
  const {
    className,
    bizTable,
    title,
    trigger,
    valueType,
    fieldNames = defaultFieldNames,
    labelInValue = false,
    panel,
    slots,
    confirmLoading,
    checkOnRow,
    onOk,
    onCancel,
    echoData: pEchoData,
    onModalCanClose,
    limitSelectedProducts = {
      num: 0,
      message: () => '',
    },
    tableId,
    wrapperClassName,
    allowClear = false,
    clearSelectedRowsWhenPageSizeChange,
  } = props;
  const { styles, cx } = useStyles();
  const { requestConfig, ...restBizTableProps } = bizTable;
  const { top: topSlot } = slots ?? {};
  const { type: selectionType = 'checkbox' } =
    bizTable.table.rowSelection ?? {};

  const [modalOpen, setModalOpen] = useState(false);

  const crossPageSelectTableRef =
    useRef<CrossPageSelectTableRef<DataType>>(null);
  const echoDataRef = useRef(false);

  const echoData = useCallback(async () => {
    if (!echoDataRef.current) {
      return;
    }

    const data = await pEchoData?.();

    if (data?.length) {
      crossPageSelectTableRef.current?.setSelectedRows(data);
    }
  }, [pEchoData]);

  const showModal = useCallback(() => {
    setModalOpen(true);
    echoDataRef.current = true;
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    onCancel?.();
  }, [onCancel]);

  const onModalOk = useCallback(async () => {
    const selectedRows =
      crossPageSelectTableRef.current?.getSelectedRowData().selectedRows ?? [];

    if (!allowClear && !selectedRows.length) {
      msgWarn('请勾选列表数据');
      return;
    }

    const { num, message: messageHandle } = limitSelectedProducts;
    if (!!num && selectedRows.length > num) {
      const tipsStr = messageHandle(num);
      msgWarn(tipsStr);
      return;
    }

    // 自定义校验弹窗是否可关闭
    const customCanClose = onModalCanClose?.(selectedRows) ?? true;
    if (!customCanClose) {
      return;
    }

    let canClose = true;
    switch (valueType) {
      case 'select': {
        const data = dealWithSelectData({
          data: selectedRows,
          selectionType,
          fieldNames,
          labelInValue,
        });
        onOk(data);
        break;
      }
      default: {
        const close = await onOk(selectedRows);
        if (close === false) {
          canClose = false;
        }

        break;
      }
    }

    if (canClose) {
      closeModal();
    }
  }, [
    allowClear,
    closeModal,
    fieldNames,
    labelInValue,
    limitSelectedProducts,
    onModalCanClose,
    onOk,
    selectionType,
    valueType,
  ]);

  const finalRequestConfig = useMemo(():
    | TableRequestConfig<DataType, ParamsType>
    | false => {
    if (!requestConfig) {
      return false;
    }

    const { onRequestFinally, ...restConfig } = requestConfig;

    return {
      ...restConfig,
      onRequestFinally: () => {
        onRequestFinally?.();
        void echoData();
        echoDataRef.current = false;
      },
    };
  }, [echoData, requestConfig]);

  useImperativeHandle(ref, () => ({
    showModal,
    getSelectedRows: () =>
      crossPageSelectTableRef.current?.getSelectedRowData(),
    setSelectedRows: crossPageSelectTableRef.current?.setSelectedRows,
  }));

  const [wrapperDomHeight, setWrapperDomHeight] = useState(0);

  const afterOpenChange = useCallback((open: boolean) => {
    if (open) {
      setWrapperDomHeight(
        crossPageSelectTableRef.current?.getWrapperDomHeight() ?? 0,
      );
    }
  }, []);

  return (
    <Fragment>
      {trigger?.(showModal)}
      <Modal
        destroyOnClose
        fixedMaxHeight
        className={clsx(cx(styles.selection_modal), className)}
        title={title}
        open={modalOpen}
        type="edit"
        size="xl"
        confirmLoading={confirmLoading}
        tableId={tableId}
        onCancel={closeModal}
        onOk={onModalOk}
        afterOpenChange={afterOpenChange}
      >
        <Flex className="h-full overflow-x-clip" vertical>
          {topSlot ?? null}

          <CrossPageSelectTable
            ref={crossPageSelectTableRef}
            bizTable={
              {
                ...restBizTableProps,
                requestConfig: finalRequestConfig,
              } as BizTableProps<DataType, ParamsType>
            }
            wrapperDomHeight={wrapperDomHeight}
            panel={panel}
            selectionType={selectionType}
            wrapperClassName={cx('h-0 flex-1', wrapperClassName)}
            checkOnRow={checkOnRow}
            clearSelectedRowsWhenPageSizeChange={
              clearSelectedRowsWhenPageSizeChange
            }
          />
        </Flex>
      </Modal>
    </Fragment>
  );
};

/** 通用选择弹窗 */
export const SelectionModal = forwardRef(SelectionModalComponent) as <
  DataType extends CommonRecord,
  ParamsType extends CommonRecord = CommonRecord,
>(
  props: SelectionModalProps<DataType, ParamsType> & {
    ref?: ForwardedRef<SelectionModalRef<DataType>>;
  },
) => ReturnType<typeof SelectionModalComponent>;

const useStyles = createStyles(({ css }) => ({
  selection_modal: css`
    > div:nth-of-type(1) {
      height: 100%;
    }
  `,
}));
