import { Modal, msgSuccess, Tabs, type ModalRef } from '@slt/base-ui';
import type { ToastVO } from '@slt/services';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { BatchOperationResContent } from './BatchOperationResContent';
import { copyToClipboard } from '@slt/base-utils';

export type BatchResultConfirmModalRef = {
  showBatchQueryConfirmModal: (data?: ToastVO[]) => void;
};

type Props = {
  batchQueryFieldsConfig: { label: string; fieldName: string }[];
};

export const BatchResultConfirmModal = forwardRef<
  BatchResultConfirmModalRef,
  Props
>((props, ref) => {
  const { batchQueryFieldsConfig } = props;

  const [activeKey, setActiveKey] = useState<string>('');
  const [toastVOList, setToastVOList] = useState<ToastVO[]>([]);

  const modalRef = useRef<ModalRef>();

  const showBatchQueryConfirmModal = useCallback((data?: ToastVO[]) => {
    if (!data) {
      return;
    }

    if (Array.isArray(data)) {
      // 过滤掉fail为0的
      const newData = data.filter((item) => item.fail > 0);

      // 输入查询的数据全都为1，则不弹窗
      if (newData.length === 0 || newData.every((item) => item.total <= 1)) {
        return;
      }

      setToastVOList(newData);
      setActiveKey(newData?.[0]?.queryFieldName);
      modalRef.current?.onOpen();
    }
  }, []);

  const handleOk = useCallback(async () => {
    const toast = toastVOList.find(
      (toast) => toast.queryFieldName === activeKey,
    );
    const copyContent = toast?.failList?.join('\n') ?? '';
    await copyToClipboard(copyContent);
    msgSuccess('复制成功');
  }, [activeKey, toastVOList]);

  useImperativeHandle(
    ref,
    () => ({
      showBatchQueryConfirmModal,
    }),
    [showBatchQueryConfirmModal],
  );

  return (
    <Modal
      title="查询失败结果"
      ref={modalRef}
      type="view"
      size="m"
      okText="复制失败数据"
      onOk={handleOk}
    >
      <Tabs
        activeKey={activeKey}
        onChange={(key) => setActiveKey(key)}
        items={toastVOList.map((item) => {
          const {
            success = 0,
            total = 0,
            queryFieldName,
            failList = [],
          } = item;
          const label =
            batchQueryFieldsConfig.find(
              (con) => con.fieldName === item.queryFieldName,
            )?.label ?? item.queryFieldName;

          return {
            label,
            key: queryFieldName,
            children: (
              <BatchOperationResContent
                tableId={queryFieldName}
                successCount={success}
                failCount={total - success}
                totalCount={total}
                tableColumns={[
                  {
                    title: '序号',
                    key: 'rowIndex',
                    width: 60,
                    render: (_, record, index) => index + 1,
                  },
                  {
                    title: label,
                    key: queryFieldName,
                    dataIndex: queryFieldName,
                    width: 400,
                  },
                ]}
                dataSource={(failList ?? []).map((str) => ({
                  [queryFieldName]: str,
                }))}
              />
            ),
          };
        })}
      />
    </Modal>
  );
});
