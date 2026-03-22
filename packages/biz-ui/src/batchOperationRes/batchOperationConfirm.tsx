import { Button, message, Modal, modalWidthBySizeType } from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import type {
  BatchOperationFailListVO,
  BatchOperationResultVO,
} from '@slt/services';
import { batchMessageTips } from './batchMessageTips';
import { BatchOperationResContent } from './BatchOperationResContent';
import {
  defaultDataName,
  defaultOptName,
  defaultContinueName,
  defaultTableColumns,
} from './constants';
import styles from './styles.module.less';
import type { BatchOperationConfirmParams } from './types';

/**
 * 批量操作后提示操作结果
 */
export const batchOperationConfirm = <
  DataType extends BatchOperationResultVO = BatchOperationResultVO,
>(
  params: BatchOperationConfirmParams<DataType>,
) => {
  const { response, successMsg, reload } = params;
  const { data, message: _msg } = response;
  const { fail = 0, success = 0, failList, allSuccess } = data ?? {};

  if (response?.success) {
    if (allSuccess === true) {
      message.success(successMsg || '操作成功');
      reload?.();
      return;
    }

    if (failList?.length) {
      batchOperationTipConfirmModal(params);
    } else {
      batchMessageTips({ fail, success, _msg });
      reload?.();
    }
  }
};

/** 针对批量操作完成之后 结果响应的二次弹窗 */
export const batchOperationTipConfirmModal = <
  DataType extends BatchOperationResultVO,
>(
  params: BatchOperationConfirmParams<DataType>,
) => {
  const {
    tableId,
    copyKey = 'no',
    optName = defaultOptName,
    dataName = defaultDataName,
    continueName = defaultContinueName,
    extraContent,
    response,
    customizeHeaderContent,
    showPartitionTitle,
    tablePartitionClassName,
    getTableColumns,
    onCancel,
    reload,
    modalProps = {},
    continueCallback,
    showIndex = true,
  } = params;
  const { data, message: _msg } = response;
  const {
    fail = 0,
    allFail = false,
    success = 0,
    total,
    failList,
  } = data || {};

  let copyContent: string;
  let hasContinueFlag = false;
  if (failList?.length) {
    copyContent = failList.map((r) => r[copyKey]).join(',');
    // 检查是否存在 continueFlag 为 true 的记录
    hasContinueFlag = failList?.some((item: any) => item?.continueFlag);
  }

  const content = (
    <BatchOperationResContent<BatchOperationFailListVO>
      tableId={tableId}
      successCount={success}
      failCount={fail}
      totalCount={total}
      extraContent={extraContent}
      tableColumns={[
        ...(showIndex
          ? [
              {
                title: '序号',
                key: 'index',
                width: 60,
                render: (_v, _r, index) => (index || 0) + 1,
              },
            ]
          : []),
        ...(getTableColumns
          ? getTableColumns(defaultTableColumns)
          : defaultTableColumns),
      ]}
      dataSource={failList}
      customizeHeaderContent={customizeHeaderContent}
      showPartitionTitle={showPartitionTitle}
      tablePartitionClassName={tablePartitionClassName}
    />
  );

  const handleOk = async (e?: React.MouseEvent<HTMLElement>) => {
    await copyToClipboard(copyContent);
    message.success('复制成功');
    // 批量操作中有成功的，则reload
    !allFail && reload?.();
    // NOTE: situ - 返回reject promise是为了不让弹窗关闭
    return Promise.reject(new Error('复制成功'));
  };

  const handleCancel = () => {
    onCancel?.();
    // 批量操作中有成功的，则reload
    !allFail && reload?.();
  };

  const handleContinue = () => {
    continueCallback?.(true);
    modal.destroy();
  };

  const modal = Modal.confirm({
    className: styles.confirmContent,
    title: optName,
    content,
    icon: null,
    width: modalWidthBySizeType.s,
    centered: true,
    onOk: handleOk,
    onCancel: handleCancel,
    okText: `复制${dataName}`,
    footer: (_, { OkBtn, CancelBtn }) => (
      <>
        <CancelBtn />
        <OkBtn />
        {hasContinueFlag && continueCallback ? (
          <Button type="primary" onClick={handleContinue}>
            {continueName}
          </Button>
        ) : null}
      </>
    ),
    ...modalProps,
  });
};
