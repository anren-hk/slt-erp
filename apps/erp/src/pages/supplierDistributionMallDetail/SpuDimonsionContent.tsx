import {
  MarketSearchForm,
  type MarketQueryCheckableItem,
  type MarketQuerySelectedValue,
} from '@/components/biz';
import {
  useDataCompletePlatformList,
  usePlatformList,
  useSalePlatformList,
} from '@/hooks/data/usePlatformList';
import { useTagList } from '@/hooks/data/useTagList';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  Button,
  DownOutlined,
  Dropdown,
  Flex,
  Modal,
  msgInfo,
  msgSuccess,
  Space,
  Typography,
  useAuthProps,
  type DropdownMenuProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  bmsDistributionMallGoodsMallPin,
  bmsDistributionMallGoodsMallUnpin,
  bmsDistributionMallSpuListUrl,
  MarketGoodsSearchBy,
  MarketGoodsSortType,
  type DistributionMallSpuVO,
} from '@slt/services';
import { isNil, pick } from 'lodash-es';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { OfflineGoodsModal } from '../goodsStoreInfo/components/OfflineGoodsModal';
import { useMaterialEnums } from '../goodsStoreInfo/hooks/useMaterialEnums';
import {
  getMarketQueryList,
  getQueryFormList,
  useSpuTableColumns,
} from './columns';
import { tableSelectAlertMsg } from './constants';
import PromotionMallModal from './PromotionMallModal';
import { SortTopGoodsModal } from './SortTopGoodsModal';
import type { SortTopGoodsModalRef } from './types';

type Props = {
  canPromoteMall: boolean;
};

/**
 * @description 分销商城管理 - 商品维度
 * @author anye
 * @date 2024-12-04
 */
export const SpuDimonsionContent = (props: Props) => {
  const { canPromoteMall } = props;

  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});
  const [marketQueryParams, setMarketQueryParams] = useState<CommonRecord>({});

  const tableRef = useRef<BizTableRef<DistributionMallSpuVO>>(null);
  const sortTopGoodsModalRef = useRef<SortTopGoodsModalRef>(null);

  const { openTab } = useOpenTab();
  const { supplierStatus } = useMaterialEnums();
  const userInfo = useUserInfo();
  const basicTagList = useTagList();

  const { data: dataCompletePlatformList } = useDataCompletePlatformList();
  const { data: salePlatformList } = useSalePlatformList();
  const { hasAuth: canPromoteToDistributor } = useAuthProps({
    authId: '972',
  });
  const { hasAuth: canSortGoods } = useAuthProps({
    authId: '723',
  });
  const { hasAuth: canOfflineGoods } = useAuthProps({
    authId: '721',
  });

  const { mutate: mutatePinGoods } = useMutation(
    bmsDistributionMallGoodsMallPin,
  );

  const { mutate: mutateUnpinGoods } = useMutation(
    bmsDistributionMallGoodsMallUnpin,
  );

  const reloadTable = () => {
    tableRef.current?.reload();
  };

  /** 批量置顶 */
  const onClickBatchTop = useCallback(
    (p: {
      rows: Array<DistributionMallSpuVO> | undefined;
      isBatch: boolean;
    }) => {
      const { rows, isBatch } = p;

      if (!rows?.length) {
        msgInfo(tableSelectAlertMsg);
        return;
      }

      const confirmBatchTop = async () => {
        const ids = rows.map((r) => r.id).join(',');
        const { data } = await mutatePinGoods({ ids });

        if (data) {
          msgSuccess(`${isBatch ? '批量' : ''}置顶成功`);
          tableRef.current?.reload();
        }
      };

      Modal.confirm({
        title: '温馨提示',
        content: '确认置顶所选商品吗？',
        onOk: confirmBatchTop,
      });
    },
    [mutatePinGoods],
  );

  /** 批量取消置顶 */
  const onClickBatchUntop = useCallback(
    (p: {
      rows: Array<DistributionMallSpuVO> | undefined;
      isBatch: boolean;
      reload: () => void;
    }) => {
      const { rows, isBatch, reload } = p;

      if (!rows?.length) {
        msgInfo(tableSelectAlertMsg);
        return;
      }

      const confirmBatchUntop = async () => {
        const ids = rows.map((r) => r.id).join(',');
        const { data } = await mutateUnpinGoods({ ids });

        if (data) {
          msgSuccess(`${isBatch ? '批量' : ''}取消置顶成功`);
          tableRef.current?.reload();
          reload?.();
        }
      };

      Modal.confirm({
        title: '温馨提示',
        content: '确认取消置顶所选商品吗？',
        onOk: confirmBatchUntop,
      });
    },
    [mutateUnpinGoods],
  );

  const renderToppingNode = useCallback(
    (record: DistributionMallSpuVO): ReactElement => {
      const isPin = !!record.mallPin;

      return (
        <Typography.Link
          onClick={() => {
            if (isPin) {
              onClickBatchUntop({
                rows: [record],
                isBatch: false,
                reload: reloadTable,
              });
            } else {
              onClickBatchTop({ rows: [record], isBatch: false });
            }
          }}
        >
          {isPin ? '取消置顶' : '置顶'}
        </Typography.Link>
      );
    },
    [onClickBatchTop, onClickBatchUntop],
  );

  const leftToolbar = useMemo((): ReactElement => {
    const batchTopItems: DropdownMenuProps['items'] = [
      { label: '批量取消置顶', key: '批量取消置顶' },
      { label: '置顶商品排序', key: '置顶商品排序' },
    ];

    return (
      <Space>
        <Button
          authId="82"
          type="primary"
          size="small"
          onClick={() => {
            openTab(routerMap.goodsStoreInfo.route);
          }}
        >
          上架商品
        </Button>

        {canPromoteToDistributor && canPromoteMall ? (
          <PromotionMallModal
            initialPromotionContent={2}
            showHiddenFormItemList={[]}
          >
            {(onClick) => {
              return (
                <Button
                  size="small"
                  onClick={() => {
                    const selectedRowKeys = tableRef.current
                      ?.getSelectedRows()
                      .selectedRows?.map((val) => {
                        return {
                          platformDistributionSpuName:
                            val.platformDistributionSpuName,
                          id: val.id,
                        };
                      });

                    if (!selectedRowKeys?.length) {
                      msgInfo('请先勾选数据');
                      return false;
                    }

                    onClick(String(userInfo?.userId), selectedRowKeys);
                  }}
                >
                  推广商品给分销商
                </Button>
              );
            }}
          </PromotionMallModal>
        ) : null}

        {canSortGoods ? (
          <Dropdown.Button
            menu={{
              items: batchTopItems,
              onClick: (info) => {
                const rows = tableRef.current?.getSelectedRows().selectedRows;

                switch (info.key) {
                  case '批量取消置顶': {
                    onClickBatchUntop({
                      rows,
                      isBatch: true,
                      reload: reloadTable,
                    });
                    break;
                  }
                  case '置顶商品排序': {
                    sortTopGoodsModalRef.current?.showModal();
                    break;
                  }
                }
              },
            }}
            size="small"
            icon={<DownOutlined />}
            onClick={() => {
              const rows = tableRef.current?.getSelectedRows().selectedRows;
              onClickBatchTop({ rows, isBatch: true });
            }}
          >
            批量置顶
          </Dropdown.Button>
        ) : null}

        {canOfflineGoods ? (
          <OfflineGoodsModal
            trigger={
              <Button type="default" size="small">
                批量下架
              </Button>
            }
            tableRef={tableRef}
          />
        ) : null}
      </Space>
    );
  }, [
    canOfflineGoods,
    canPromoteMall,
    canPromoteToDistributor,
    canSortGoods,
    onClickBatchTop,
    onClickBatchUntop,
    openTab,
    userInfo?.userId,
  ]);

  const marketQueryList = useMemo(() => {
    const tagList = basicTagList?.map(
      (r): MarketQueryCheckableItem => ({ label: r.key, value: r.value }),
    );

    return getMarketQueryList({
      dimension: 'spu',
      supplierStatus,
      basicTagList: tagList,
      dataCompletePlatformList: dataCompletePlatformList.map((r) => ({
        label: r.name,
        value: r.code,
      })),
      salePlatformList: salePlatformList.map((r) => ({
        label: r.name,
        value: r.code,
      })),
    });
  }, [
    basicTagList,
    dataCompletePlatformList,
    salePlatformList,
    supplierStatus,
  ]);

  const queryFormList = useMemo(() => {
    return getQueryFormList('spu');
  }, []);

  const tableColumns = useSpuTableColumns({
    tableRef,
    canSortGoods,
    canOfflineGoods,
    renderToppingNode,
  });

  const onMarketQueryChange = useCallback(
    (values: MarketQuerySelectedValue) => {
      const {
        platformDataComplete,
        coverFareStatus,
        hasDetailImg,
        hasCopyrightImg,
        supplierStatus,
        platformSaleType,
        platformProhibitType,
        categoryIdList,
        priceControlStatus,
        ...restValues
      } = values;

      setMarketQueryParams({
        ...restValues,
        platformDataComplete: platformDataComplete?.at(0),
        coverFareStatus: coverFareStatus?.at(0),
        hasDetailImg: hasDetailImg?.at(0),
        hasCopyrightImg: hasCopyrightImg?.at(0),
        supplierStatus: supplierStatus?.at(0),
        platformSaleType: platformSaleType?.at(0),
        platformProhibitType: platformProhibitType?.at(0),
        categoryIdList: categoryIdList?.slice(-1),
        priceControlStatus: priceControlStatus?.at(0),
      });
    },
    [],
  );

  const onQuery = useCallback(
    (
      values: CommonRecord & {
        startOnlineTime?: string;
        endOnlineTime?: string;
      },
    ) => {
      const { onlineTime, startOnlineTime, endOnlineTime } = values;

      const vagueKeys = Object.keys(values).filter((key) =>
        key.includes('VagueType'),
      );
      const queryFormNames = queryFormList
        .map((r) => r.formItemProps?.name)
        .filter((name) => !isNil(name))
        .concat(vagueKeys);
      const { ...restValues } = pick(values, queryFormNames);

      setQueryFormParams({
        ...restValues,
        // resetFieldsValue没有清除掉startOnlineTime,endOnlineTime，根据onlineTime判断下
        startOnlineTime: onlineTime ? startOnlineTime : undefined,
        endOnlineTime: onlineTime ? endOnlineTime : undefined,
        timeStamp: String(Date.now()),
      });
      tableRef.current?.setSelectedRows([]);
      tableRef.current?.setPageInfo({ current: 1 });
    },
    [queryFormList],
  );

  const onReset = useCallback(() => {
    setQueryFormParams({});
    tableRef.current?.setSelectedRows([]);
    tableRef.current?.setPageInfo({ current: 1 });
  }, []);

  return (
    <Flex vertical gap={8}>
      <MarketSearchForm
        marketQueryProps={{
          list: marketQueryList,
          tagSmallFont: true,
          presets: ['商品类目'],
          onChange: onMarketQueryChange,
        }}
        queryFormProps={{ list: queryFormList }}
        onQuery={onQuery}
        onReset={onReset}
      />

      <BizTable
        table={{
          wrapperClassName: twMerge('px-sm'),
          id: '1733315226',
          columns: tableColumns,
          scroll: { y: '430px' },
          tableRef,
          rowKey: 'platformDistributionSpuId',
        }}
        offAdaptiveHeight
        toolbar={{ left: leftToolbar }}
        requestConfig={{
          api: { url: bmsDistributionMallSpuListUrl },
          extraParams: {
            ...queryFormParams,
            ...marketQueryParams,
            searchBy: MarketGoodsSearchBy['分销商城商品查询'],
            sortType: MarketGoodsSortType['DistributionMallSort'],
          },
        }}
        search={false}
      />

      <SortTopGoodsModal
        ref={sortTopGoodsModalRef}
        onClickBatchUntop={onClickBatchUntop}
        reload={reloadTable}
      />
    </Flex>
  );
};
