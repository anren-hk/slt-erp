import type { ExpandAllTableColumnType } from '@/pages/combinationGoods/type';
import { useCallback, useMemo } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  GoodsImage,
  TableOperationGroup,
  Typography,
  TypographyV2,
  Tag,
  Flex,
  SysTooltip,
  msgSuccess,
  useAuthProps,
  FileSearchOutlined,
} from '@slt/base-ui';
import type { TableColumnType } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import { isNil } from 'lodash-es';
import { StockDetailModal } from '../../stockDetailModal/StockDetailModal';

import type { CommonRecord } from '@slt/base-utils';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';
import {
  OperationConfirm,
  OperationLogModal,
  type BizTableRef,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  goodsBatchDeleteSpu,
  basicResourceAssociateGoodsToResConfirm,
} from '@slt/services';
import {
  SystemLogType,
  ResourceAssociateEnum,
  PLACEHOLDER,
  LogSubdivisionModuleEnum,
} from '@slt/utils';
import {
  ControlPriceDetailModal,
  SingleGoodsRelationModal,
} from '@/components/biz';
import type {
  RelatedParsingConfirmParams,
  BasicGoodsPageSkuDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { authIdsMap } from '@/constants/authIds';
import { SingleGoodsRelatedModal } from '@/pages/goodsInfo/goodsInfoList/SingleGoodsRelatedModal';
import { ReferenceCostColumn } from '@/pages/goodsInfo/goodsInfoList/ReferenceCostColumn';
import { combinationGoodsColumnSettings } from '../constants';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useColumns = (params: {
  reloadTable: () => void;
  tableId: string;
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  fieldCustomColumns: TableColumnType<CommonRecord>[];
  hoveredRowId?: string;
  distributionType: DistributionTypeEnum;
}) => {
  const {
    reloadTable,
    tableId,
    tableRef,
    hoveredRowId,
    fieldCustomColumns,
    distributionType,
  } = params;
  const { mutate: mutateConfirmPackage } = useMutation(
    basicResourceAssociateGoodsToResConfirm,
  );

  const { costVisible } = useCostAuthContext();

  const { openTab } = useOpenTab();

  const { hasAuth: hasViewAuth } = useAuthProps({
    authId: authIdsMap.combinationGoods.view, // 组合商品查看权限ID
  });
  const { hasAuth: hasViewFixedCostAuth } = useAuthProps({
    authId: authIdsMap.combinationGoods.viewFixedCost, // 组合商品查看固定成本价权限ID
  });

  const getEditCostPriceModal = useCallback((record: BasicGoodsPageSkuDTO) => {
    if (!costVisible) {
      return null;
    }

    return (
      <OperationLogModal
        modalTitle="组合品固定成本价修改记录"
        trigger={(showModal) => (
          <FileSearchOutlined
            className="ml-xxs text-lg text-primary"
            onClick={(e) => {
              e.stopPropagation();
              showModal();
            }}
          />
        )}
        operateModule={routerMap.combinationGoods.name}
        searchSource={SystemLogType.ERP}
        // 下面这个是后端约定的3-id表示拿固定成本价的
        id={`3-${record.id}`}
        tableId="1758794128900"
      />
    );
  }, []);

  // 跳转到组合商品详情页
  const toCombinationGoodsDetailPage = useCallback(
    (id: string) => {
      openTab(
        tableId === 'ownCombination'
          ? routerMap.combinationGoodsView.route
          : routerMap.distributionCombinationGoodsView.route,
        {
          search: { id },
        },
      );
    },
    [openTab, tableId],
  );
  const handleConfirmPackage = useCallback(
    async (data: RelatedParsingConfirmParams[]) => {
      const { success } = await mutateConfirmPackage(data);

      if (success) {
        tableRef.current?.reload();
        msgSuccess('素材包关联成功');

        return true;
      }

      return false;
    },
    [mutateConfirmPackage, tableRef],
  );

  const columns = useMemo((): TableColumnType<ExpandAllTableColumnType>[] => {
    const columnSettings = combinationGoodsColumnSettings;

    return [
      {
        title: columnSettings.mainUrl.title,
        key: columnSettings.mainUrl.key,
        render: (url: string) => {
          if (url) {
            return <GoodsImage size="small" key={url} src={url} />;
          }
        },
      },
      {
        title: columnSettings.goodsNo.title,
        key: columnSettings.goodsNo.key,
        sort: true,
        batchCopy: true,
        render: (_, record) => {
          const { goodsNo, id } = record;
          if (!goodsNo) {
            return null;
          }
          return (
            <TypographyV2.Text
              copyable
              className={`${hasViewAuth ? 'cursor-pointer text-primary' : ''} whitespace-pre`}
              onClick={
                hasViewAuth ? () => toCombinationGoodsDetailPage(id) : undefined
              }
            >
              {goodsNo}
            </TypographyV2.Text>
          );
        },
      },
      {
        title: columnSettings.goodsName.title,
        key: columnSettings.goodsName.key,
        sort: true,
      },
      {
        title: columnSettings.barcode.title,
        key: columnSettings.barcode.key,
        sort: true,
        batchCopy: true,
        rowCopy: true,
        render: (text: string) => {
          if (!text) {
            return null;
          }
          return (
            <TypographyV2.Text copyable className="whitespace-pre">
              {text}
            </TypographyV2.Text>
          );
        },
      },
      {
        title: columnSettings.supplierName.title,
        key: columnSettings.supplierName.key,
      },
      {
        title: columnSettings.printType.title,
        key: columnSettings.printType.key,
        sort: true,
        render: (_, record) => {
          return record?.printTypeDesc || '';
        },
      },
      {
        title: columnSettings.orderDisplayType.title,
        key: columnSettings.orderDisplayType.key,
        sort: true,
        render: (_, record) => {
          return record?.orderDisplayTypeDesc || '';
        },
      },
      {
        title: columnSettings.pricingPrice.title,
        key: columnSettings.pricingPrice.key,
        sort: true,
      },
      {
        title: columnSettings.referenceCost.title,
        key: columnSettings.referenceCost.key,
        sort: true,
        render: (text: string, record) => {
          return hasViewFixedCostAuth ? (
            <ReferenceCostColumn
              text={text}
              record={record}
              hoveredRowId={hoveredRowId}
              getEditCostPriceModal={getEditCostPriceModal}
            />
          ) : (
            <TypographyV2.Text>{text}</TypographyV2.Text>
          );
        },
      },
      {
        title: columnSettings.realStockNum.title,
        key: columnSettings.realStockNum.key,
        hidden: distributionType === DistributionTypeEnum['Distribution'],
        render: (_, record) => {
          const { realStockNum, id, goodsNo, goodsName } = record;

          if (!isNil(realStockNum)) {
            return (
              <StockDetailModal
                trigger={<TypographyV2.Link>{realStockNum}</TypographyV2.Link>}
                goodType="组合商品"
                id={id}
                showValues={{ goodsNo, goodsName }}
              />
            );
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        title: columnSettings.saleStockNum.title,
        key: columnSettings.saleStockNum.key,
        hidden: distributionType === DistributionTypeEnum['Distribution'],
      },
      {
        title: columnSettings.deliverStockNum.title,
        key: columnSettings.deliverStockNum.key,
        hidden: distributionType === DistributionTypeEnum['Distribution'],
      },
      {
        title: columnSettings.tagList.title,
        key: columnSettings.tagList.key,
        render: (_, record) => {
          return record.tagList?.map((item) => item.name).join(',') ?? '-';
        },
      },
      {
        title: columnSettings.resourceId.title,
        key: columnSettings.resourceId.key,
        titleRender: (title) => (
          <>
            {title}
            <SysTooltip title="可以从素材库中关联素材包，当下游分销商选品后，可以下载对应的素材包" />
          </>
        ),
        exportKey: 'resourceName',
        render: (value: string, record) => {
          if (!value) {
            return (
              <Flex>
                <TypographyV2.Text>未关联,</TypographyV2.Text>
                <SingleGoodsRelationModal
                  type={ResourceAssociateEnum.商品}
                  goodsType={GoodsCombineType.组合}
                  basicInfo={{
                    id: record.id ?? '',
                    name: record.goodsName ?? '',
                    code: record.goodsNo ?? '',
                  }}
                  trigger={
                    <TypographyV2.Link
                      authId={{
                        authId: authIdsMap.combinationGoods.batchUpdate,
                        authType: 'disabled',
                      }}
                    >
                      去关联
                    </TypographyV2.Link>
                  }
                  onOk={handleConfirmPackage}
                />
              </Flex>
            );
          }
          return (
            <SingleGoodsRelatedModal
              basicInfo={{
                id: record.id ?? '',
                name: record.goodsName ?? '',
                code: record.goodsNo ?? '',
              }}
              packageInfo={{
                id: value,
                name: record.resourceName ?? '',
              }}
              goodsType={GoodsCombineType.组合}
              tableRef={tableRef}
              trigger={
                <TypographyV2.Link
                  authId={{
                    authId: authIdsMap.combinationGoods.batchUpdate,
                    authType: 'disabled',
                  }}
                >
                  已关联
                </TypographyV2.Link>
              }
            />
          );
        },
      },
      {
        title: columnSettings.distributionType.title,
        key: columnSettings.distributionType.key,
        sort: true,
        render: (_, record) => {
          return record.distributionType === 1 ? '自有组合' : '分销组合';
        },
      },
      {
        title: columnSettings.categoryName.title,
        key: columnSettings.categoryName.key,
        sort: true,
      },
      {
        title: columnSettings.bookCategoryName.title,
        key: columnSettings.bookCategoryName.key,
      },
      {
        title: columnSettings.weight.title,
        key: columnSettings.weight.key,
        sort: true,
      },
      {
        title: columnSettings.minimumPrice.title,
        key: columnSettings.minimumPrice.key,
        sort: true,
      },
      {
        title: columnSettings.standardPrice.title,
        key: columnSettings.standardPrice.key,
        sort: true,
      },
      {
        title: columnSettings.basicDistributionPrice.title,
        key: columnSettings.basicDistributionPrice.key,
        width: 120,
        sort: true,
      },
      {
        title: columnSettings.l1.title,
        key: columnSettings.l1.key,
        sort: true,
        render: (_, record) => {
          return record.extensionPriceList?.find(
            (item) => item.extensionKey === 'L1',
          )?.extensionValue;
        },
      },
      {
        title: columnSettings.l2.title,
        key: columnSettings.l2.key,
        sort: true,
        render: (_, record) => {
          return record.extensionPriceList?.find(
            (item) => item.extensionKey === 'L2',
          )?.extensionValue;
        },
      },
      {
        title: columnSettings.l3.title,
        key: columnSettings.l3.key,
        sort: true,
        render: (_, record) => {
          return record.extensionPriceList?.find(
            (item) => item.extensionKey === 'L3',
          )?.extensionValue;
        },
      },
      {
        title: columnSettings.l4.title,
        key: columnSettings.l4.key,
        sort: true,
        render: (_, record) => {
          return record.extensionPriceList?.find(
            (item) => item.extensionKey === 'L4',
          )?.extensionValue;
        },
      },
      {
        title: columnSettings.l5.title,
        key: columnSettings.l5.key,
        sort: true,
        render: (_, record) => {
          return record.extensionPriceList?.find(
            (item) => item.extensionKey === 'L5',
          )?.extensionValue;
        },
      },
      {
        title: columnSettings.priceControlFlag.title,
        key: columnSettings.priceControlFlag.key,
        hidden: distributionType === DistributionTypeEnum.Distribution,
        titleRender: (title) => {
          return (
            <>
              {title}
              <SysTooltip title="仅支持对自有商品设置控价，分销商品继承供应商的控价信息且不可修改" />
            </>
          );
        },
        render: (value: boolean, record) => {
          if (value) {
            return <ControlPriceDetailModal label="商品" id={record.id} />;
          }

          return null;
        },
      },
      {
        title: columnSettings.enable.title,
        key: columnSettings.enable.key,
        sort: true,
        render: (enable: number) =>
          enable === 1 ? (
            <Tag color="success">启用</Tag>
          ) : (
            <Tag color="error">停用</Tag>
          ),
      },
      {
        title: columnSettings.createSourceName.title,
        key: columnSettings.createSourceName.key,
        sort: true,
      },
      {
        title: columnSettings.createName.title,
        key: columnSettings.createName.key,
        sort: true,
      },
      {
        width: 'time',
        title: columnSettings.gmtCreate.title,
        key: columnSettings.gmtCreate.key,
        sort: true,
      },
      ...fieldCustomColumns,
      {
        title: columnSettings.action.title,
        key: columnSettings.action.key,
        fixed: 'right',
        width: 120,
        needExport: false,
        render: (_: unknown, record) => {
          const onClickToEdit = () => {
            openTab(
              tableId === 'ownCombination'
                ? routerMap.combinationGoodsEdit.route
                : routerMap.distributionCombinationGoodsEdit.route,
              {
                search: {
                  id: record.id,
                },
              },
            );
          };

          const onClickToCopy = () => {
            openTab(
              tableId === 'ownCombination'
                ? routerMap.combinationGoodsAdd.route
                : routerMap.distributionCombinationGoodsAdd.route,
              {
                search: {
                  id: record.id,
                },
              },
            );
          };

          const onDelete = async () => {
            return await net.fetch(
              goodsBatchDeleteSpu({ ids: record.id, draft: 0 }),
            );
          };

          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <Typography.Link authId="793" onClick={onClickToEdit}>
                      编辑
                    </Typography.Link>
                  ),
                  authId: '793',
                  key: '编辑',
                  show: true,
                },
                {
                  label: (
                    <Typography.Link authId="792" onClick={onClickToCopy}>
                      复制
                    </Typography.Link>
                  ),
                  authId: '792',
                  key: '复制',
                  show: true,
                },
                {
                  label: (
                    <OperationConfirm
                      batchResult={false}
                      successMsg="删除成功"
                      reload={reloadTable}
                      modalProps={{
                        title: '提示',
                        content: '是否确认删除该数据',
                        type: 'info',
                      }}
                      onConfirm={
                        onDelete as () => Promise<NetQueryDataType<boolean>>
                      }
                    >
                      {(onClick) => {
                        return (
                          <Typography.Link authId="794" onClick={onClick}>
                            删除
                          </Typography.Link>
                        );
                      }}
                    </OperationConfirm>
                  ),
                  authId: '794',
                  key: '删除',
                  show: true,
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule={routerMap.combinationGoods.name} // 自由组合/分销组合
                      searchSource={SystemLogType.ERP}
                      id={record.id}
                      tableId="1736304226"
                      extraParams={{
                        excludeOperateTypeList: [
                          LogSubdivisionModuleEnum.固定成本价修改,
                          LogSubdivisionModuleEnum.固定成本价新增,
                        ],
                      }}
                    />
                  ),
                  key: 'log',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [
    distributionType,
    fieldCustomColumns,
    hasViewAuth,
    toCombinationGoodsDetailPage,
    hasViewFixedCostAuth,
    hoveredRowId,
    getEditCostPriceModal,
    tableRef,
    handleConfirmPackage,
    reloadTable,
    openTab,
    tableId,
  ]);

  return {
    columns,
  };
};
