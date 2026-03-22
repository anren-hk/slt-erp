import { MarketAnnouncement } from '@/components/biz';
import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  Alert,
  Divider,
  Flex,
  FullSpin,
  message,
  Partition,
  Tabs,
  useAuthProps,
  type TabsProps,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  bmsDistributionMallGet,
  bmsDistributionMallUpdate,
  type BmsDistributionMallGetParams,
  type DistributionMallVO,
} from '@slt/services';
import { windowOpen } from '@slt/utils';
import { isEmpty, isNil } from 'lodash-es';
import { useCallback, useMemo, useState } from 'react';
import {
  DimonsionTabKey,
  EntryButtonKey,
  entryButtonList,
  mallPromotionButtonList,
} from './constants';
import { EntryButton } from './EntryButton';
import { FreightFareModal } from './FreightFareModal';
import { FullfillModal } from './FullfillModal';
import PromotionMallModal from './PromotionMallModal';
import { SkuDimonsionContent } from './SkuDimonsionContent';
import { SpuDimonsionContent } from './SpuDimonsionContent';
import { useStyles } from './styles';
import { renderFullfillAlertMsg } from './utils';

/**
 * @description 分销商城管理
 * @author anye
 * @date 2024-12-04
 */
const SupplierDistributionMallDetailScreen = () => {
  const [inviteParams] = useIsExistInviteParams();

  const [activeTabKey, setActiveTabKey] = useState<string>(
    DimonsionTabKey['按商品'],
  );

  const { styles } = useStyles();
  const { openTab } = useOpenTab();
  const userInfo = useUserInfo();
  const { hasAuth: canPromoteMall } = useAuthProps({ authId: '972' });
  const { hasAuth: canViewMallPromotion } = useAuthProps({ authId: '980' });
  const { hasAuth: canEditContact } = useAuthProps({
    authId: '715',
  });
  const { hasAuth: canEditFreightFare } = useAuthProps({
    authId: '716',
  });
  const { hasAuth: canEditPriceControl } = useAuthProps({
    authId: '711',
  });

  const {
    data: mallInfo,
    reload: reloadDistributionMallInfo,
    isLoading: mallInfoLoading,
  } = useQuery(
    bmsDistributionMallGet({ ...inviteParams } as BmsDistributionMallGetParams),
  );

  const { mutate: mutateDistributionMallUpdate } = useMutation(
    bmsDistributionMallUpdate,
  );

  const problemsData = useMemo((): Array<keyof DistributionMallVO> => {
    if (isNil(mallInfo)) {
      /** 数据未初始化 */
      return [];
    }

    const calcMap: Array<{ key: keyof DistributionMallVO; value: boolean }> = [
      {
        key: 'defaultFareTemplateId',
        value: !!mallInfo.defaultFareTemplateId,
      },
      {
        key: 'orderCutoffTime',
        value: !!mallInfo.orderCutoffTime,
      },
      {
        key: 'contactPersonInfo',
        value: !isEmpty(parseJSON(mallInfo.contactPersonInfo, 'object')),
      },
    ];

    return calcMap.filter((r) => !r.value).map((r) => r.key);
  }, [mallInfo]);

  const onClickEntryButton = useCallback(
    (key: EntryButtonKey) => {
      switch (key) {
        case EntryButtonKey['联系人']: {
          if (!canEditContact) {
            message.info('无该按扭权限，请联系管理员开通');
            return;
          }

          openTab(routerMap.contactSetting.route);
          break;
        }
        case EntryButtonKey['分销控价']: {
          if (!canEditPriceControl) {
            message.info('无该按扭权限，请联系管理员开通');
            return;
          }

          openTab(routerMap.commodityPriceControlManagement.route);
          break;
        }
        case EntryButtonKey['商城预览']: {
          if (mallInfo?.id) {
            windowOpen({
              route: routerMap.supplierDistributionMall.route,
              params: { id: mallInfo.id },
            });
          } else {
            message.error('参数错误');
          }

          break;
        }
      }
    },
    [canEditContact, canEditPriceControl, mallInfo?.id, openTab],
  );

  const tabItems = useMemo((): TabsProps['items'] => {
    return [
      {
        key: DimonsionTabKey['按商品'],
        label: '按商品',
        children: <SpuDimonsionContent canPromoteMall={canPromoteMall} />,
      },
      {
        key: DimonsionTabKey['按规格'],
        label: '按规格',
        children: <SkuDimonsionContent />,
      },
    ];
  }, [canPromoteMall]);

  return (
    <Flex className="h-full w-full" vertical gap={8}>
      <Flex justify="space-between" align="center" className="w-fll bg-white">
        <div className="flex-1">
          <Partition title="商城设置" className="!px-lg">
            <Flex vertical={false} wrap gap={68}>
              {entryButtonList.map((p) => {
                switch (p.key) {
                  case EntryButtonKey['分销运费']: {
                    return (
                      <FreightFareModal
                        key={p.key}
                        mallInfo={mallInfo}
                        mutateDistributionMallUpdate={
                          mutateDistributionMallUpdate
                        }
                        reloadDistributionMallInfo={reloadDistributionMallInfo}
                      >
                        {(onClick) => {
                          return (
                            <EntryButton
                              {...p}
                              onClick={() => {
                                if (!canEditFreightFare) {
                                  message.info(
                                    '无该按扭权限，请联系管理员开通',
                                  );
                                  return;
                                }

                                onClick();
                              }}
                            />
                          );
                        }}
                      </FreightFareModal>
                    );
                  }
                  default: {
                    return (
                      <EntryButton
                        {...p}
                        key={p.key}
                        onClick={() => {
                          onClickEntryButton(p.key);
                        }}
                      />
                    );
                  }
                }
              })}
            </Flex>
          </Partition>
        </div>
        <Divider type="vertical" className="m-0 h-[60%]" />
        <div className="flex-1">
          <Partition title="商城推广" className="!px-lg">
            <Flex vertical={false} wrap gap={68}>
              {mallPromotionButtonList.map((val) => {
                if (val.key === EntryButtonKey['商城浏览记录']) {
                  return (
                    <EntryButton
                      {...val}
                      key={val.key}
                      onClick={() => {
                        if (!canViewMallPromotion) {
                          message.info('无该按扭权限，请联系管理员开通');
                          return;
                        }

                        openTab(routerMap.mallPromotionChannelsDetail.route, {
                          search: { id: '' },
                          canBack: true,
                          refresh: true,
                        });
                      }}
                    />
                  );
                } else {
                  return (
                    <PromotionMallModal
                      key={val.key}
                      showHiddenFormItemList={[]}
                    >
                      {(onClick) => {
                        return (
                          <EntryButton
                            {...val}
                            onClick={() => {
                              if (!canPromoteMall) {
                                message.info('无该按扭权限，请联系管理员开通');
                                return;
                              }

                              onClick(String(userInfo?.userId));
                            }}
                          />
                        );
                      }}
                    </PromotionMallModal>
                  );
                }
              })}
            </Flex>
          </Partition>
        </div>
      </Flex>

      {problemsData.length ? (
        <Alert
          className="mx-sm"
          message={renderFullfillAlertMsg(problemsData.length)}
          type="warning"
          showIcon
          action={
            <FullfillModal
              mallInfo={mallInfo}
              problems={problemsData}
              mutateDistributionMallUpdate={mutateDistributionMallUpdate}
              reloadDistributionMallInfo={reloadDistributionMallInfo}
            />
          }
        />
      ) : null}

      <MarketAnnouncement
        mallInfo={mallInfo}
        editable
        reload={reloadDistributionMallInfo}
      />

      <Tabs
        className={styles.tabs}
        type="card"
        size="small"
        items={tabItems}
        activeKey={activeTabKey}
        onChange={setActiveTabKey}
      />
      <FullSpin spinning={mallInfoLoading} />
    </Flex>
  );
};

export default SupplierDistributionMallDetailScreen;
