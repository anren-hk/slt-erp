import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import {
  platformBillSubType,
  PlatformBillType,
} from '@/pages/platformOriginalBill/constants';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  DownloadOutlined,
  Flex,
  Form,
  msgSuccess,
  Radio,
  Typography,
  type FormInstance,
  type IUploadFile,
} from '@slt/base-ui';
import { ImportBusinessType, type ImportButtonRef } from '@slt/biz-ui';
import { ImportButton, importTemplateUrl } from '@slt/biz-ui';
import { net } from '@slt/net';
import { stockPlatformBillImport } from '@slt/services';
import { enumToOptions, windowOpen } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef } from 'react';
import { usePlatformBillContext } from './context/PlatformBillContext';

const businessTypeMap = {
  [PlatformBillType.淘系账单]: ImportBusinessType.淘系微信账单导入,
  [PlatformBillType.拼多多账单]: ImportBusinessType['拼多多-货款账单导入'],
  [PlatformBillType.其他平台账单]: ImportBusinessType.其他平台账单导入,
};

enum ImportMethodType {
  '按日期覆盖导入' = 1,
  '追加导入' = 2,
}

const ImportMethodForm = ({
  form,
  formId,
}: {
  form: FormInstance;
  formId: string;
}) => {
  const { styles } = useStyles();
  return (
    <Form
      id={formId}
      className="w-full"
      enableUnsavedWarning={false}
      autoFocusField={false}
      form={form}
      initialValues={{
        importMethod: ImportMethodType['按日期覆盖导入'],
      }}
    >
      <Form.Item label="导入方式：" name="importMethod">
        <Radio.Group
          className={`${styles.radioGroups}`}
          options={enumToOptions(ImportMethodType)}
        />
      </Form.Item>
    </Form>
  );
};

export const ImportBillButton = () => {
  const { platformType, platformSubType } = usePlatformBillContext();
  const { openTab } = useOpenTab();
  const [billForm] = Form.useForm<{ importMethod: ImportMethodType }>();
  const [adaptiveForm] = Form.useForm<{ importMethod: ImportMethodType }>();
  const importButtonRef = useRef<ImportButtonRef>(null);

  const importBusinessType = useMemo(() => {
    if (platformType === PlatformBillType.京东账单) {
      return platformSubType === platformBillSubType.京东日账单
        ? ImportBusinessType.京东日账单导入
        : ImportBusinessType.京东钱包导入;
    } else {
      return businessTypeMap[platformType as keyof typeof businessTypeMap];
    }
  }, [platformSubType, platformType]);

  const handleImport = useCallback(
    async (
      fileInfo: IUploadFile | undefined,
      cb?: () => void,
      isAdaptive: boolean = false,
    ) => {
      const { importMethod } = !isAdaptive
        ? billForm.getFieldsValue()
        : adaptiveForm.getFieldsValue();

      if (fileInfo?.url) {
        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          stockPlatformBillImport({
            fileName: name,
            fileUrl: url,
            fileSize: size,
            platformBillType: platformType,
            platformBillSubType: platformSubType,
            importType: importMethod,
            adaptivePlatformImport: isAdaptive,
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          if (isAdaptive) {
            importButtonRef.current?.cancelModal();
          }

          openTab(routerMap.importResult.route, {
            search: {
              businessType: importBusinessType,
            },
          });
        }
      }
    },
    [
      adaptiveForm,
      billForm,
      importBusinessType,
      openTab,
      platformSubType,
      platformType,
    ],
  );

  const billElement = useMemo(() => {
    return <ImportMethodForm formId="ImportBillForm" form={billForm} />;
  }, [billForm]);

  const adaptiveElement = useMemo(() => {
    return <ImportMethodForm formId="ImportAdaptiveForm" form={adaptiveForm} />;
  }, [adaptiveForm]);

  const downloadWrapSlot = useMemo(() => {
    if (platformType === PlatformBillType.拼多多账单) {
      return (
        <Flex justify="space-between" align="center">
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => {
              const templateUrl = importTemplateUrl[importBusinessType];
              templateUrl &&
                windowOpen({ route: `${templateUrl}?t=${Date.now()}` });
            }}
          >
            点击下载导入模板
          </Button>
          <ImportButton
            authIds={{
              addImport: authIdsMap.platformOriginalBill.import,
              queryImport: authIdsMap.platformOriginalBill.import,
            }}
            uploadTipsSlot={
              <>
                <Typography.Text>
                  支持拖拽或点击csv文件上传，系统会自动识别出店铺，且会自动删除首尾4行无效数据
                </Typography.Text>
              </>
            }
            fileType={['csv']}
            downloadWrapSlot={<></>}
            title="导入账单"
            customizeElement={adaptiveElement}
            onOk={(fileInfo: IUploadFile | undefined, cb?: () => void) =>
              handleImport(fileInfo, cb, true)
            }
            importDesc={[
              {
                text: '将在平台下载的文件解压后直接拖入到导入框内，系统会自动识别出对应的店铺',
                style: {
                  color: 'red',
                },
                isImportant: true,
              },
              {
                text: '按日期覆盖导入，选择此方法，如果系统内已经存在与导入数据相同日期的账单数据,将先删除现有数据，然后执行导入任务',
              },
              {
                text: '追加导入，选择此方法，将不会考虑系统内现有数据,直接选择文件的数据导入系统中。(此方法可能导致账单数据重复,请用户自行控制)',
              },
            ]}
            businessType={importBusinessType}
            customImportElement={(openModal: () => void) => {
              return (
                <Typography.Link
                  onClick={() => {
                    openModal();
                  }}
                >
                  自适应平台格式智能导入
                </Typography.Link>
              );
            }}
          />
        </Flex>
      );
    }
    return null;
  }, [adaptiveElement, importBusinessType, handleImport, platformType]);

  const firstDescription = useMemo(() => {
    if (
      platformType === PlatformBillType.淘系账单 &&
      platformSubType === platformBillSubType.淘系微信账单
    ) {
      return '导入格式支持平台后台导出文件，您可以不用对后台导出的文件做任何调整，直接导入本系统';
    }
    return '模板只要包含系统标准模板的红色必填字段列（如自己的模板跟系统下载的标准模板相比有多余列/缺少列/列字段顺序不同）均支持导入';
  }, [platformSubType, platformType]);

  return (
    <ImportButton
      ref={importButtonRef}
      authIds={{
        addImport: authIdsMap.platformOriginalBill.import,
        queryImport: authIdsMap.platformOriginalBill.import,
      }}
      downloadWrapSlot={downloadWrapSlot}
      fileType={['excel']}
      customizeElement={billElement}
      businessType={importBusinessType}
      title="导入账单"
      importDesc={[
        {
          text: firstDescription,
          style: {
            color: 'red',
          },
          isImportant: true,
        },
        {
          text: '按日期覆盖导入，选择此方法，如果系统内已经存在与导入数据相同日期的账单数据,将先删除现有数据，然后执行导入任务',
        },
        {
          text: '追加导入，选择此方法，将不会考虑系统内现有数据,直接选择文件的数据导入系统中。(此方法可能导致账单数据重复,请用户自行控制)',
        },

        { text: '仅支持excel文件(xls、xlsx)，不支持csv文件' },
      ]}
      onOk={handleImport}
    />
  );
};

const useStyles = createStyles(({ css }) => ({
  radioGroups: css`
    .ant-radio-wrapper {
      margin-inline-end: 24px;
    }
  `,
}));
