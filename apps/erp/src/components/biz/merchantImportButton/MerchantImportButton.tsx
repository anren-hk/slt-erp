import { routerMap } from '@/router/routerMap';
import { useOpenTaxRate } from '@/store/system';
import {
  Form,
  msgSuccess,
  Typography,
  type FormInstance,
  type IUploadFile,
} from '@slt/base-ui';
import {
  distributorImportTemplateUrl,
  distributorImportWithTaxTemplateUrl,
  ExportBusinessType,
  ImportBusinessType,
  ImportButtonV2,
  supplierImportTemplateUrl,
  supplierImportWithTaxTemplateUrl,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { basicMerchantRelationImport, bossTaskExport } from '@slt/services';
import { ImportFileTypeEnum, MerchantType } from '@slt/utils';
import { useCallback, useMemo } from 'react';
import { MerchantImportFieldEmptyForm } from './MerchantImportFieldEmptyForm';
import type { MerchantImportFieldEmptyFormValues } from './type';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { CommonRecord } from '@slt/base-utils';

export type ExportConfigDTO = {
  exportColumn: string;
  exportShowName: string;
};

type Props = {
  merchantType: MerchantType;
  importAuthId: string;
  searchForm: FormInstance<CommonRecord>;
  getExportConfigs: () => ExportConfigDTO[];
};

/** 供应商、客户导入新增及导入修改 */
export const MerchantImportButton = (props: Props) => {
  const { merchantType, importAuthId, searchForm, getExportConfigs } = props;

  const { openTab } = useOpenTab();
  const openTaxRate = useOpenTaxRate();
  const { mutate: exportMerchantList } = useMutation(bossTaskExport);

  const [form] = Form.useForm<MerchantImportFieldEmptyFormValues>();

  const isSupplier = useMemo(
    () => merchantType === MerchantType.SUPPLIER,
    [merchantType],
  );

  const merchantText = useMemo(
    () => (isSupplier ? '供应商' : '客户'),
    [isSupplier],
  );

  const businessType = useMemo(() => {
    return isSupplier
      ? ExportBusinessType.供应商导入修改
      : ExportBusinessType.客户导入修改;
  }, [isSupplier]);

  const { mutate: mutateImportSupplier } = useMutation(
    basicMerchantRelationImport,
  );

  const handleExportCheck = useCallback(async () => {
    const formValues = searchForm.getFieldsValue();
    const values = {
      ...formValues,
      pageSize: 200,
    };
    const params = {
      templateId: businessType,
      fileName: ExportBusinessType[businessType],
      queryCondition: values,
      userExportConfigs: [...getExportConfigs()],
    };

    const res = await exportMerchantList(params);
    if (res.success) {
      openTab(routerMap.exportResult.route, {
        search: {
          businessType,
        },
      });
    }
  }, [searchForm, businessType, getExportConfigs, exportMerchantList, openTab]);

  // 导入模板链接
  const handleDownloadTemplate = useCallback(() => {
    if (isSupplier) {
      // 供应商导入
      return openTaxRate
        ? supplierImportWithTaxTemplateUrl
        : supplierImportTemplateUrl;
    } else {
      // 客户导入
      return openTaxRate
        ? distributorImportWithTaxTemplateUrl
        : distributorImportTemplateUrl;
    }
  }, [isSupplier, openTaxRate]);

  // 导入
  const handleImportMerchant = useCallback(
    async (
      fileInfo: IUploadFile | undefined,
      cb?: () => void,
      isImportEdit?: boolean,
    ) => {
      if (fileInfo) {
        const { filedEmpty } = form.getFieldsValue();
        const params = {
          merchantType,
          fileName: fileInfo?.name || '',
          fileUrl: fileInfo?.url || '',
          optType: isImportEdit
            ? ImportFileTypeEnum.导入修改
            : ImportFileTypeEnum.导入新增,
          ...(isImportEdit ? { importType: filedEmpty } : {}),
        };
        const res = await mutateImportSupplier(params);
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');

          let businessType: ImportBusinessType;
          if (merchantType === MerchantType.SUPPLIER) {
            // 供应商导入
            businessType = isImportEdit
              ? ImportBusinessType.供应商导入修改
              : ImportBusinessType.供应商导入新增;
          } else {
            // 客户导入
            businessType = isImportEdit
              ? ImportBusinessType.客户导入修改
              : ImportBusinessType.客户导入新增;
          }

          openTab(routerMap.importResult.route, {
            search: { businessType },
          });
        }
      }
    },
    [form, merchantType, mutateImportSupplier, openTab],
  );

  return (
    <ImportButtonV2
      items={[
        {
          key: 'addImport',
          label: '导入新增',
          authId: importAuthId,
          title: `导入新增${merchantText}`,
          desc: [
            {
              text: (
                <Typography.Text type="danger">
                  {merchantText}名称、{merchantText}编码必填
                </Typography.Text>
              ),
            },
            {
              text: isSupplier
                ? '供应商标签在系统不存在时，将自动新增改标签'
                : '客户类型未填写时，默认分销；折扣等级未填写时，默认1级',
            },
          ],
          onDownloadTemplate: handleDownloadTemplate,
          onOk: (file, cb) => handleImportMerchant(file, cb, false),
        },
        {
          key: 'editImport',
          label: '导入修改',
          authId: importAuthId,
          title: `导入修改${merchantText}`,
          desc: [
            {
              text: (
                <Typography.Text>
                  <Typography.Text className="text-primary">
                    {merchantText}编码为必填字段；
                  </Typography.Text>
                  导入模板只要包含{merchantText}
                  编码即可导入(多列/少列/顺序不同多列均并不影响导入)
                </Typography.Text>
              ),
            },
            {
              text: `下载模板时将默认导出当前列表查询出的${merchantText}信息；若未做查询则导出全部${merchantText}`,
            },
            { text: `导入时按${merchantText}编码匹配，匹配到则覆盖更新` },
          ],
          downloadRightWrapCustomizeElement: (
            <MerchantImportFieldEmptyForm form={form} isSupplier={isSupplier} />
          ),
          onCancel: () => {
            form.resetFields();
          },
          onDownloadTemplate: handleExportCheck,
          onOk: (file, cb) => handleImportMerchant(file, cb, true),
        },
      ]}
    />
  );
};
