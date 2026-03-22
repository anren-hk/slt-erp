import { useOpenTab } from '@/hooks/useOpenTab';
import { DistributionType } from '@/pages/distributionPrice/constant';
import { routerMap } from '@/router/routerMap';
import {
  Form,
  msgSuccess,
  type IUploadFile,
  type TreeDataNodeWithParents,
} from '@slt/base-ui';
import { ImportBusinessType } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  basicGoodsCombinationImport,
  basicGoodsCombinationImportTemplateDownload,
  goodsBatchDeleteSpu,
  goodsBatchDisableSpu,
  goodsBatchEnableSpu,
} from '@slt/services';
import type { RawValue } from '@slt/utils';
import { useCallback } from 'react';
import { useMutation } from '@slt/net-query';
import { DistributionTypeEnum, ImportFileTypeEnum } from '@slt/utils';

export const useCombinationGoodsToolbar = (params: {
  activeKey: string;
  selectedNode: TreeDataNodeWithParents | undefined;
}) => {
  const { activeKey, selectedNode } = params;
  const { mutate: mutateTemplateDownload } = useMutation(
    basicGoodsCombinationImportTemplateDownload,
  );
  const [filedEmptyForm] = Form.useForm<{
    filedEmpty: number;
  }>();
  const { openTab } = useOpenTab();

  const handleCombinationGoodsAdd = () => {
    const search =
      selectedNode?.key &&
        selectedNode?.key !== '-1' &&
        selectedNode?.key !== '-2'
        ? {
          categoryId: selectedNode?.key,
          categoryName: selectedNode?.title,
        }
        : undefined;
    if (activeKey === 'ownCombination') {
      openTab(routerMap.combinationGoodsAdd.route, {
        search,
      });
    } else {
      openTab(routerMap.distributionCombinationGoodsAdd.route, {
        search,
      });
    }
  };

  const handleImportCombinationGoods = useCallback(
    async (
      fileInfo: IUploadFile | undefined,
      cb?: () => void,
      isImportEdit?: boolean,
    ) => {
      if (fileInfo) {
        const { url, name } = fileInfo;
        const { filedEmpty } = filedEmptyForm.getFieldsValue();
        if (!isImportEdit) {
          const res = await net.fetch(
            basicGoodsCombinationImport({
              fileName: name,
              fileUrl: url,
              fileType: ImportFileTypeEnum.导入新增,
              distributionType:
                activeKey === 'ownCombination'
                  ? DistributionType.Self
                  : DistributionType.Other,
            }),
          );

          if (res.success) {
            cb?.();
            msgSuccess('操作成功');
            openTab(routerMap.importResult.route, {
              search: { businessType: ImportBusinessType.组合商品导入 },
            });
          }
        } else {
          const res = await net.fetch(
            basicGoodsCombinationImport({
              fileName: name,
              fileUrl: url,
              fileType: ImportFileTypeEnum.导入修改,
              distributionType:
                activeKey === 'ownCombination'
                  ? DistributionType.Self
                  : DistributionType.Other,
              importNullDataFilterOrCover: filedEmpty,
            }),
          );
          if (res.success) {
            cb?.();
            msgSuccess('操作成功');
            openTab(routerMap.importResult.route, {
              search: {
                businessType: ImportBusinessType.组合品导入修改,
              },
            });
          }
        }
      }
    },
    [openTab, activeKey],
  );

  const handleGetCombinationGoodsImportTemplateUrl = useCallback(async () => {
    const res = await mutateTemplateDownload({
      distributionType:
        activeKey === 'ownCombination'
          ? DistributionTypeEnum.Owned
          : DistributionTypeEnum.Distribution,
    });
    if (res.success) {
      return res.data;
    }
  }, [activeKey, mutateTemplateDownload]);

  const onBatchEnable = async (ids: Array<RawValue>) => {
    return await net.fetch(goodsBatchEnableSpu(ids.join(',')));
  };

  const onBatchDisable = async (ids: Array<RawValue>) => {
    return await net.fetch(
      goodsBatchDisableSpu({
        ids: ids.join(','),
      }),
    );
  };

  const onBatchDelete = async (ids: Array<RawValue>) => {
    return await net.fetch(
      goodsBatchDeleteSpu({ ids: ids.join(','), draft: 0 }),
    );
  };

  return {
    handleCombinationGoodsAdd,
    handleImportCombinationGoods,
    handleGetCombinationGoodsImportTemplateUrl,
    onBatchEnable,
    onBatchDisable,
    onBatchDelete,
    filedEmptyForm,
  };
};
