import {
  Button,
  Flex,
  Modal,
  Typography,
  LoadingOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  type OnCancel,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { bossTaskImportGetUrl } from '@slt/services';
import { useCallback, useState } from 'react';

interface UploadInfoShowProps {
  importLoading: boolean;
  resultVisible: boolean;
  successCount: number;
  failCount: number;
  taskId: string;
  onClose: () => void;
}

export const UploadInfoShow: React.FC<UploadInfoShowProps> = ({
  importLoading,
  resultVisible,
  successCount,
  failCount,
  taskId,
  onClose,
}) => {
  const { mutate: getFailImportUrl } = useMutation(bossTaskImportGetUrl);
  const onDownloadFail = useCallback(
    (onClose?: () => void) => {
      getFailImportUrl({ taskId: taskId }).then((res) => {
        if (res.success) {
          window.open(res.data);
          onClose?.();
        }
      });
    },
    [getFailImportUrl, taskId],
  );
  return (
    <>
      {/* 导入中弹窗 */}
      <Modal
        open={importLoading}
        title="导入中"
        footer={false}
        closable={false}
        type="edit"
      >
        <Flex
          vertical
          gap={12}
          className="flex h-[200] w-full items-center justify-center"
        >
          <Flex>
            <LoadingOutlined className="text-xl" />
          </Flex>
          <Flex className="text-red">正在导入，请稍等</Flex>
        </Flex>
      </Modal>

      {/* 导入结果弹窗 */}
      <Modal
        open={resultVisible}
        title="导入结果"
        footer={() => {
          return (
            <>
              <Button onClick={onClose}>取消</Button>
              <Button
                key="download"
                type="primary"
                onClick={() => onDownloadFail?.(onClose)}
              >
                下载失败数据
              </Button>
            </>
          );
        }}
        type="edit"
        onCancel={onClose}
      >
        <Flex vertical={false} gap={40} justify="center" className="p-base">
          <Flex gap={8} align="center">
            <CheckCircleFilled
              style={{ fontSize: '24px' }}
              className="text-success"
            />
            <Typography.Text className="font-medium text-xl">
              成功：{successCount}
            </Typography.Text>
          </Flex>
          <Flex gap={8} align="center">
            <CloseCircleFilled
              style={{ fontSize: '24px' }}
              className="text-error"
            />
            <Typography.Text className="font-medium text-xl">
              失败：{failCount}
            </Typography.Text>
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
