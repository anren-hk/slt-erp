import {
  Condition,
  GoodsImage,
  msgSuccess,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { RolloutConfirmTab } from './constants';
import { routerMap } from '@/router/routerMap';
import PriceAndInventoryModal, {
  type InventoryAndPriceDataItem,
} from '../rolloutSettings/PriceAndInventoryModal';
import {
  basicPlatformRolloutGoodsFixedDataUpdate,
  PlatformRolloutWayEnum,
} from '@slt/services';
import { net } from '@slt/net';
import { convertToFixedSpuData } from '../executeRollout/util';
import { updateEditPriceSource } from '../ConfirmUpdateStoreProducts';
import type { EditPriceSource } from '../types';

interface PreCheckItem {
  platformDistributionId: string;
  platformDistributionCode: string;
  platformDistributionName: string;
  actualGoodsSpuId?: string;
  url: string;
  reason: string;
  distribution: boolean;
}

interface PreCheckData {
  successList: PreCheckItem[];
  failList: PreCheckItem[];
}

export const getTableColumns = (p: {
  activeTabKey: string | undefined;
  openTab: OpenTab;
  rolloutWay?: PlatformRolloutWayEnum;
  isShowFailActionColumn?: boolean;
  preCheckData?: PreCheckData;
  setPreCheckData?: React.Dispatch<React.SetStateAction<PreCheckData>>;
  setActiveTabKey: React.Dispatch<React.SetStateAction<string>>;
  setEditPriceSource: React.Dispatch<React.SetStateAction<EditPriceSource>>;
  selectedPlatform?: { key: string };
}): Array<TableColumnType<CommonRecord>> => {
  const {
    activeTabKey,
    openTab,
    rolloutWay,
    isShowFailActionColumn,
    selectedPlatform,
    preCheckData,
    setPreCheckData,
    setActiveTabKey,
    setEditPriceSource,
  } = p;

  /** 无法铺货的columns */
  const falseItems: Array<TableColumnType<CommonRecord>> = [
    { title: '无法铺货原因', key: 'reason', width: 'action' },
    {
      title: '操作',
      key: 'action',
      width: 'action',
      hidden: !isShowFailActionColumn,
      fixed: 'right',
      render: (_, record: CommonRecord) => {
        const { reason } = record;
        const platformDistributionId = record.platformDistributionId as string;
        const actualGoodsSpuId = record.actualGoodsSpuId as string;
        const id =
          rolloutWay === PlatformRolloutWayEnum['分销商品管理']
            ? actualGoodsSpuId
            : platformDistributionId;
        switch (reason) {
          case '铺货资料未完善':
            return (
              <Condition
                visible={rolloutWay === PlatformRolloutWayEnum['通用铺货资料']}
              >
                <Typography.Link
                  onClick={() => {
                    openTab(routerMap.goodsStoreInfoEdit.route, {
                      search: {
                        id: platformDistributionId,
                      },
                      tabSearch: {
                        activeType: selectedPlatform?.key,
                      },
                    });
                  }}
                >
                  去完善铺货资料
                </Typography.Link>
              </Condition>
            );

          case '商品铺货售价不在供应商控价范围内':
            return (
              <PriceAndInventoryModal
                rolloutWay={rolloutWay}
                targetIds={[id]}
                platformType={Number(selectedPlatform?.key)}
                okText={
                  rolloutWay === PlatformRolloutWayEnum['通用铺货资料']
                    ? '修改并更新铺货资料'
                    : '确定'
                }
                onSubmit={(dataList: InventoryAndPriceDataItem[]) => {
                  const fixedSpuDatas = convertToFixedSpuData(
                    dataList,
                    selectedPlatform?.key,
                  );
                  return new Promise<void>((resolve, reject) => {
                    if (rolloutWay !== PlatformRolloutWayEnum.通用铺货资料) {
                      const matchedItem = preCheckData?.failList?.find(
                        (item) =>
                          (rolloutWay === PlatformRolloutWayEnum['分销商品管理']
                            ? item.actualGoodsSpuId
                            : item.platformDistributionId) === id,
                      );

                      const newFailList = preCheckData?.failList?.filter(
                        (item) =>
                          (rolloutWay === PlatformRolloutWayEnum['分销商品管理']
                            ? item.actualGoodsSpuId
                            : item.platformDistributionId) !== id,
                      );

                      if (matchedItem) {
                        setPreCheckData?.({
                          ...preCheckData,
                          successList: [
                            ...(preCheckData?.successList || []),
                            matchedItem,
                          ],
                          failList: newFailList || [],
                        });

                        setActiveTabKey(RolloutConfirmTab.可铺货商品);
                      }

                      //根据平台以及商品id临时存储数据
                      setEditPriceSource((prev) => {
                        return updateEditPriceSource(
                          prev,
                          selectedPlatform?.key,
                          platformDistributionId,
                          dataList,
                        );
                      });

                      resolve();

                      return;
                    }

                    net
                      .fetch(
                        basicPlatformRolloutGoodsFixedDataUpdate({
                          platformDistributionSpuIds: [platformDistributionId],
                          platformType: Number(selectedPlatform?.key),
                          fixedSpuDatas,
                        }),
                      )
                      .then((res) => {
                        const { data, success, message } = res;
                        if (!data && !success) {
                          reject(new Error(`${message}`));
                          return;
                        }

                        msgSuccess('修改成功');
                        resolve();
                      })
                      .catch((error) => {
                        reject(new Error(`${error}`));
                      });
                  });
                }}
              >
                {(onClick) => {
                  return (
                    <Typography.Link onClick={onClick}>
                      修改价格
                    </Typography.Link>
                  );
                }}
              </PriceAndInventoryModal>
            );
        }
      },
    },
  ];

  return [
    {
      title: '序号',
      key: 'index',
      width: 60,
      fixed: 'left',
      render: (_value, _record, index) => index + 1,
    },
    {
      title: '主图',
      key: 'url',
      width: 'number',
      render: (url) => {
        return <GoodsImage size="small" src={url} />;
      },
    },
    { title: '商品编码', key: 'showCode', width: 'middleTime' },
    { title: '资料名称', key: 'showName', width: 'middleTime' },
    ...(activeTabKey === RolloutConfirmTab['不可铺货商品'] ? falseItems : []),
  ];
};
