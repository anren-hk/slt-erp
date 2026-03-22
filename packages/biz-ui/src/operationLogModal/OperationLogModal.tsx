import {
  Fragment,
  forwardRef,
  useCallback,
  useMemo,
  useState,
  useImperativeHandle,
} from 'react';
import { Condition, Modal, Typography } from '@slt/base-ui';
import { logRecordPageGet } from '@slt/services';
import { twMerge } from 'tailwind-merge';
import { basicOperateLogColumns } from '../systemLogList/columns';
import { BizTable } from '../table/BizTable';
import type { OperationLogModalProps, OperationLogModalRef } from './types';
import { SystemLogType } from '@slt/utils';
import styles from './styles.module.less';

/**
 * @description 操作日志通用弹窗
 * @author anye
 * @date 2025-01-06
 */
export const OperationLogModal = forwardRef<
  OperationLogModalRef,
  OperationLogModalProps
>((props, ref) => {
  const {
    id: businessId,
    operateModule,
    searchSource,
    tableId,
    requestConfig,
    isSpecialType = false,
    hideBtn = false,
    rowKey = 'id',
    modalTitle = '操作日志',
    trigger,
    triggerText = '日志',
    operateModuleList = [],
    extraParams,
    columns,
  } = props;

  const basicColumns = useMemo(
    () =>
      basicOperateLogColumns.filter(
        (r) =>
          searchSource === SystemLogType.BACKEND || r.key !== 'operateUserType',
      ),
    [searchSource],
  );

  const [modalOpen, setModalOpen] = useState(false);

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const tableColumns = useMemo(() => {
    return columns ? columns(basicColumns) : basicColumns;
  }, [basicColumns, columns]);

  useImperativeHandle(ref, () => ({
    showModal,
    closeModal,
  }));

  return (
    <Fragment>
      <Condition visible={!hideBtn}>
        {trigger ? (
          trigger(showModal)
        ) : (
          <Typography.Link onClick={showModal}>{triggerText}</Typography.Link>
        )}
      </Condition>
      <Modal
        className={styles.modal}
        title={modalTitle}
        type="view"
        size="xl"
        open={modalOpen}
        destroyOnClose
        footer={false}
        onCancel={closeModal}
      >
        <BizTable
          tableWrapperClassName={twMerge('mx-xs')}
          table={{
            columns: tableColumns,
            rowKey,
            id: tableId,
            rowSelection: false,
            scroll: { y: 450 },
          }}
          offAdaptiveHeight
          requestConfig={{
            ...requestConfig,
            api: requestConfig?.api ?? logRecordPageGet,
            beforeData: {
              beforeSearchData: (params) => {
                const { ...restParams } = params;
                return {
                  ...restParams,
                  businessId,
                  operateModule,
                  searchSource,
                  isSpecialType,
                  operateModuleList,
                  ...extraParams,
                };
              },
            },
          }}
          search={false}
        />
      </Modal>
    </Fragment>
  );
});
