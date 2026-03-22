import {
  Modal,
  Form,
  Flex,
  Typography,
  Alert,
  Button,
  FileUpload,
  type IUploadFile,
  DownloadOutlined,
} from '@slt/base-ui';
import { UploadStatus } from '@slt/upload-core';
import { createStyles } from 'antd-style';
import { windowOpen } from '@slt/utils';
import { useEffect, useState } from 'react';
import type { ImportModalProps } from './ImportModalTypes';
import { importTemplateUrl } from './constants';

export const ImportModal = (props: ImportModalProps) => {
  const {
    trigger,
    title,
    customizeElement,
    topSlot,
    importDesc,
    businessType,
    onDownloadTemplate,
    downloadRightWrapCustomizeElement,
    onCancel,
    onOk,
  } = props;

  const [fileInfo, setFileInfo] = useState<IUploadFile | undefined>(undefined);
  const [downloadTemplateLoading, setDownloadTemplateLoading] = useState(false);
  const [okLoading, setOkLoading] = useState(false);

  const { styles } = useStyle();
  const [form] = Form.useForm();
  const files = Form.useWatch<IUploadFile[]>('file', form);

  useEffect(() => {
    setFileInfo(files?.[0]);
  }, [files]);

  const handleDownloadTemplate = async () => {
    if (onDownloadTemplate) {
      setDownloadTemplateLoading(true);
      const result = await onDownloadTemplate();
      setDownloadTemplateLoading(false);

      if (typeof result === 'string') {
        // 添加时间戳，保证替换了同名模板文件，下载的是最新的
        windowOpen({ route: `${result}?t=${Date.now()}` });

        return;
      }
    }

    if (businessType) {
      // 根据业务类型下载对应业务类型的模板
      const templateUrl = importTemplateUrl[businessType];

      if (templateUrl) {
        windowOpen({ route: `${templateUrl}?t=${Date.now()}` });
      }
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel?.();
    setFileInfo(undefined);
    setOkLoading(false);
    setDownloadTemplateLoading(false);
  };

  const handleOk = (cb: () => void) => {
    if (!fileInfo) {
      return;
    }

    setOkLoading(true);
    void onOk(fileInfo, () => {
      setOkLoading(false);
      handleCancel();
      cb();
    });
  };

  return (
    <Modal
      okButtonProps={{
        disabled: fileInfo?.status !== UploadStatus.Done,
        loading: okLoading,
      }}
      type="edit"
      size="m"
      trigger={trigger}
      title={title}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      {customizeElement}
      <Form enableUnsavedWarning={false} autoFocusField={false} form={form}>
        <Flex vertical gap="large">
          <Flex vertical gap="middle">
            {topSlot ?? null}

            {importDesc?.length ? (
              <Flex vertical gap="small" className={styles.importTextContainer}>
                <Alert
                  type="info"
                  description={
                    <>
                      <Flex>
                        <Typography.Text className="text-base">
                          导入说明
                        </Typography.Text>
                      </Flex>
                      {importDesc.map((item, index) => (
                        <Flex key={index} gap="small">
                          <Typography.Text
                            className={
                              item.isImportant
                                ? styles.importantText
                                : undefined
                            }
                            style={item.style}
                          >
                            {index + 1}、{item.text}
                          </Typography.Text>
                        </Flex>
                      ))}
                    </>
                  }
                  className="px-base py-xs"
                />
              </Flex>
            ) : null}
            <Flex justify="space-between">
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                loading={downloadTemplateLoading}
                onClick={handleDownloadTemplate}
              >
                点击下载导入模板
              </Button>
              {downloadRightWrapCustomizeElement}
            </Flex>
          </Flex>
          <Form.Item name="file">
            <FileUpload maxCount={1} fileType="excel" />
          </Form.Item>
        </Flex>
      </Form>
    </Modal>
  );
};

const useStyle = createStyles(({ token }) => ({
  importTextContainer: {
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusSM,
  },
  importantText: {
    color: '#007AFF',
  },
}));
