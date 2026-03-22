import {
  Alert,
  Button,
  DownloadOutlined,
  DownOutlined,
  Dropdown,
  FileUpload,
  Flex,
  Form,
  Modal,
  Typography,
  useAppContext,
  type IUploadFile,
} from '@slt/base-ui';
import { windowOpen } from '@slt/utils';
import { createStyles } from 'antd-style';
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { importTemplateUrl } from './constants';
import type {
  ImportButtonItemKey,
  ImportButtonProps,
  ImportButtonRef,
} from './types';

/**
 * @deprecated 请使用 ImportButtonV2 代替
 */
export const ImportButton = forwardRef<ImportButtonRef, ImportButtonProps>(
  (props, ref) => {
    const {
      businessType,
      title,
      editImportTitle,
      showItems = ['addImport', 'queryImport'],
      children = '导入',
      importDesc,
      editImportDesc,
      gotoImportResult,
      topSlot,
      getTemplateUrl,
      onDownloadEditTemplate,
      onOk: onOkProp,
      authIds,
      customImportElement,
      importBtnText,
      addImportDownloadCustomApi,
      customizeElement = <></>,
      fileType = ['excel'],
      downloadWrapSlot,
      uploadTipsSlot,
      ...buttonProps
    } = props;
    const {
      add: addBtnText = '导入新增',
      edit: editBtnText = '导入修改',
      query: queryBtnText = '导入结果查询',
    } = importBtnText || {};

    const [fileInfo, setFileInfo] = useState<IUploadFile | undefined>(
      undefined,
    );
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [downloadTemplateLoading, setDownloadTemplateLoading] =
      useState(false);
    const [isImportEdit, setIsImportEdit] = useState(false);
    const [isImportAdd, setIsImportAdd] = useState(false);

    const { openTab } = useAppContext();
    const { styles } = useStyle();
    const [form] = Form.useForm();
    const files = Form.useWatch<IUploadFile[]>('file', form);

    useEffect(() => {
      setFileInfo(files?.[0]);
    }, [files]);

    const fileUploadStatus = useMemo(() => {
      return fileInfo?.status;
    }, [fileInfo?.status]);

    const onDownloadTemplate = useCallback(async () => {
      setDownloadTemplateLoading(true);
      if (isImportAdd && addImportDownloadCustomApi) {
        await addImportDownloadCustomApi();

        setDownloadTemplateLoading(false);
        return;
      }
      if (isImportEdit && onDownloadEditTemplate) {
        await onDownloadEditTemplate();

        setDownloadTemplateLoading(false);

        return;
      }

      let templateUrl: string | undefined;
      if (getTemplateUrl) {
        templateUrl = await getTemplateUrl();
      } else {
        // 根据业务类型下载对应业务类型的模板
        templateUrl = importTemplateUrl[businessType];
      }

      setDownloadTemplateLoading(false);

      // 添加时间戳，保证替换了同名模板文件，下载的是最新的
      templateUrl && windowOpen({ route: `${templateUrl}?t=${Date.now()}` });
    }, [
      businessType,
      getTemplateUrl,
      isImportEdit,
      isImportAdd,
      onDownloadEditTemplate,
      addImportDownloadCustomApi,
    ]);

    const onClickModal = useCallback(
      (isEdit: boolean) => {
        form.resetFields();
        setFileInfo(undefined);
        setModalOpen(true);
        setIsImportEdit(isEdit);
        setIsImportAdd(!isEdit);
      },
      [form],
    );

    const onCancel = useCallback(() => {
      setModalOpen(false);
    }, []);

    const onOk = useCallback(() => {
      onOkProp?.(fileInfo, onCancel, isImportEdit);
      // 导入成功后，要跳转到对应业务类型的导入结果页面
    }, [fileInfo, isImportEdit, onCancel, onOkProp]);

    const handleGotoImportResult = () => {
      if (gotoImportResult) {
        gotoImportResult();
      } else {
        openTab?.('/importResult');
      }
    };

    const desc = useMemo(() => {
      return isImportEdit ? editImportDesc || importDesc : importDesc;
    }, [isImportEdit, editImportDesc, importDesc]);

    useImperativeHandle(ref, () => ({
      cancelModal: onCancel,
    }));

    return (
      <Fragment>
        {customImportElement ? (
          customImportElement(() => onClickModal(false))
        ) : (
          <Dropdown
            overlayClassName="ant-row-clickRowNotSave"
            menu={{
              items: [
                {
                  label: addBtnText,
                  key: 'addImport',
                  authId: authIds?.addImport,
                  onClick: () => onClickModal(false),
                },
                {
                  label: editBtnText,
                  key: 'editImport',
                  authId: authIds?.editImport,
                  onClick: () => onClickModal(true),
                },
                {
                  label: queryBtnText,
                  key: 'queryImport',
                  authId: '-1',
                  onClick: handleGotoImportResult,
                },
              ].filter((item) =>
                showItems.includes(item.key as ImportButtonItemKey),
              ),
            }}
          >
            <Button icon={<DownOutlined />} iconPosition="end" {...buttonProps}>
              {children}
            </Button>
          </Dropdown>
        )}
        <Modal
          open={modalOpen}
          okButtonProps={{
            disabled: fileUploadStatus !== 'done',
          }}
          type="edit"
          title={isImportEdit ? editImportTitle || title : title}
          onOk={onOk}
          onCancel={onCancel}
          size="m"
        >
          {customizeElement}
          <Form enableUnsavedWarning={false} autoFocusField={false} form={form}>
            <Flex vertical gap="large">
              <Flex vertical gap="middle">
                {topSlot ?? null}

                {desc?.length ? (
                  <Flex
                    vertical
                    gap="small"
                    className={styles.importTextContainer}
                  >
                    <Alert
                      type="info"
                      description={
                        <>
                          <Flex>
                            <Typography.Text className="text-base">
                              导入说明
                            </Typography.Text>
                          </Flex>
                          {desc?.map((item, index) => (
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
                      className="px-sm py-xs"
                    />
                  </Flex>
                ) : null}
                {!downloadWrapSlot ? (
                  <Flex>
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      loading={downloadTemplateLoading}
                      onClick={onDownloadTemplate}
                    >
                      点击下载导入模板
                    </Button>
                  </Flex>
                ) : (
                  downloadWrapSlot
                )}
              </Flex>
              <Form.Item name="file">
                <FileUpload
                  maxCount={1}
                  fileType={fileType}
                  tipsSlot={uploadTipsSlot}
                />
              </Form.Item>
            </Flex>
          </Form>
        </Modal>
      </Fragment>
    );
  },
);

const useStyle = createStyles(({ token }) => ({
  importTextContainer: {
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusSM,
  },
  importantText: {
    color: '#007AFF',
  },
}));
