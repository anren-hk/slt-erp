import {
  ExportBusinessType,
  ImportBusinessType,
  ImportButton,
} from '@slt/biz-ui';
import type { GoodsStoreInfoType } from '../type';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionImport,
  basicDistributionImportTemplateDownload,
  bossTaskExport,
} from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { net } from '@slt/net';
import { useRequest } from 'ahooks';
import type { CommonRecord } from '@slt/base-utils';
import { userExportConfigs } from '../constants';

type Props = {
  /** 业务场景：material-资料；specification-规格 */
  scene: GoodsStoreInfoType;
  searchParamsRef: React.MutableRefObject<CommonRecord>;
};

const ImportGoodsButton = (props: Props) => {
  const { scene, searchParamsRef } = props;

  const { openTab } = useOpenTab();

  const { mutate: mutateImport } = useMutation(basicDistributionImport);

  const { mutate: mutateBossTaskExport } = useMutation(bossTaskExport);

  const { runAsync } = useRequest(
    () => net.fetch(basicDistributionImportTemplateDownload()),
    {
      manual: true,
    },
  );

  return (
    <ImportButton
      title="导入新增平台资料"
      editImportTitle="导入修改平台资料"
      key="import"
      businessType={ImportBusinessType.平台铺货资料导入新增}
      showItems={['addImport', 'editImport', 'queryImport']}
      authIds={{
        addImport: '76',
        editImport: '77',
      }}
      importDesc={[
        {
          text: `导入时按商品编码匹配商品信息、自有组合、分销商品管理，匹配到自动建立关联关系${scene === 'material' ? '；未匹配到自动新增一条商品信息' : ''}`,
          isImportant: true,
        },
        {
          text: '导入时1~5级分销价，如果任一填写则均以模板填写内容导入；如果均未填写则根据新增页面的批量设置1~5分销价的公式自动计算；无公式则为空',
          isImportant: true,
        },
        {
          text: '导入时以模板填写内容为准，不以匹配到的关联商品为准',
        },
        {
          text: '导入成功后同步资料到商品信息时按商品编码+规格编码匹配，有就更新，没有就新增',
        },
      ]}
      editImportDesc={[
        {
          text: '规格编码为必填字段；导入模板只要包含规格编码即可导入（如比下载的模板多了列/缺少列/列顺序不同）',
          isImportant: true,
        },
        {
          text: '下载模板时将默认导出当前列表查询出的平台资料；若未做查询则导出全部资料',
          isImportant: true,
        },
        {
          text: '导入时按规格编码匹配，匹配到1个则覆盖更新；匹配到多个则导入失败需手工修改',
        },
        {
          text: '导入时1~5级分销价，如果任一修改则均以模板填写内容导入；如果均未填写则根据编辑页面的批量设置1~5分销价的公式自动计算；无公式则不更新',
        },
      ]}
      onDownloadEditTemplate={async () => {
        const { success } = await mutateBossTaskExport({
          templateId: ExportBusinessType.平台铺货资料导出,
          fileName: ExportBusinessType[ExportBusinessType.平台铺货资料导出],
          queryCondition: {
            exportType: scene === 'material' ? 0 : 1,
            ...searchParamsRef.current,
          },
          userExportConfigs,
        });

        if (success) {
          openTab(routerMap.exportResult.route, {
            search: {
              businessType: ExportBusinessType.平台铺货资料导出,
            },
          });
        }
      }}
      getTemplateUrl={async () => {
        const { data } = await runAsync();
        return data || '';
      }}
      onOk={async (fileInfo, cb, isImportEdit) => {
        const { success } = await mutateImport({
          fileUrl: fileInfo?.url || '',
          fileSize: fileInfo?.size || 0,
          fileType: isImportEdit ? 2 : 1,
          fileName: fileInfo?.name || '',
        });

        if (success) {
          cb?.();
          openTab(routerMap.importResult.route, {
            search: {
              businessType: isImportEdit
                ? ImportBusinessType.平台铺货资料导入修改
                : ImportBusinessType.平台铺货资料导入新增,
            },
          });
        }
      }}
    />
  );
};

export default ImportGoodsButton;
