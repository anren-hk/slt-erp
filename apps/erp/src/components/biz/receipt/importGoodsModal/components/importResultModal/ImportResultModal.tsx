import { useCallback } from 'react';
import {
  Button,
  Flex,
  Modal,
  Typography,
  LoadingOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
} from '@slt/base-ui';
import type { ImportResultModalProps } from '../../types';

/**单据-导入商品结果 */
export const ImportResultModal = (props: ImportResultModalProps) => {
  const { importLoading, importResult, onClose } = props;
  const { resultVisible, successNum, failNum, failFileUrl } =
    importResult || {};

  const handleDownLoad = useCallback(() => {
    failFileUrl && window.open(failFileUrl);
  }, [failFileUrl]);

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
          <Flex className="text-red">正在导入，请勿关闭弹窗</Flex>
        </Flex>
      </Modal>
      {/* 导入结果弹窗 */}
      <Modal
        open={!importLoading ? resultVisible : false}
        title="导入结果"
        footer={() => {
          return (
            <>
              <Button onClick={onClose}>取消</Button>
              {failFileUrl ? (
                <Button key="download" type="primary" onClick={handleDownLoad}>
                  下载失败数据
                </Button>
              ) : null}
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
              成功：{successNum}
            </Typography.Text>
          </Flex>
          <Flex gap={8} align="center">
            <CloseCircleFilled
              style={{ fontSize: '24px' }}
              className="text-error"
            />
            <Typography.Text className="font-medium text-xl">
              失败：{failNum}
            </Typography.Text>
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
