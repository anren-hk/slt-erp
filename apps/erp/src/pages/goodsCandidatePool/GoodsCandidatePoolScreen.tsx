import {
  MarketFooter,
  MarketHeader,
  PlatformRollout,
  type PlatformRolloutRef,
} from '@/components/biz';
import { pageContainerMinWidth } from '@/constants/common';
import { Flex, Form, List } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicSupplierMerchantApplyCooperation,
  bmsMarketGoodsCandidatePoolList,
  bmsMarketGoodsCandidatePoolRemove,
  PlatformRolloutWayEnum,
  type BmsMarketGoodsCandidatePoolListDTO,
  type BmsMarketGoodsCandidatePoolListParams,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { GoodsCandidateCard } from './GoodsCandidateCard';
import { ListHeader } from './ListHeader';
import { useStyles } from './styles';
import { useTitle } from 'ahooks';

/**
 * @description 选品市场 - 待选品库
 * @author anye
 * @date 2024-12-03
 */
const GoodsCandidatePoolScreen = () => {
  const [queryFormParams, setQueryFormParams] = useState<CommonRecord>({});
  const [selectedGoods, setSelectedGoods] = useState<
    Array<MarketGoodsSpuCardVO>
  >([]);

  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  useTitle('待选品库 - 书链通选品市场');
  const { styles } = useStyles();
  const [queryForm] = Form.useForm<CommonRecord>();

  const requestParams = useMemo((): BmsMarketGoodsCandidatePoolListParams => {
    return {
      ...queryFormParams,
    };
  }, [queryFormParams]);

  const {
    data: candidatePoolList,
    isLoading: candidatePoolListLoading,
    reload: reloadCandidatePoolList,
  } = useQuery<Array<BmsMarketGoodsCandidatePoolListDTO>>(
    bmsMarketGoodsCandidatePoolList(requestParams),
  );

  const { mutate: mutateApplyCooperation } = useMutation(
    basicSupplierMerchantApplyCooperation,
  );

  const { mutate: mutateRemoveGoods } = useMutation(
    bmsMarketGoodsCandidatePoolRemove,
  );

  /** 所有待选品的商品 */
  const allCandidateGoods = useMemo((): Array<MarketGoodsSpuCardVO> => {
    return (
      candidatePoolList
        ?.flatMap((item) => item.marketGoodsSpuCardList)
        .filter((item) => !isNil(item)) ?? []
    );
  }, [candidatePoolList]);

  const onQuery = useCallback((values: CommonRecord) => {
    setQueryFormParams({ ...values, timeStamp: String(Date.now()) });
  }, []);

  const onReset = useCallback(() => {
    setQueryFormParams({});
    queryForm.resetFields();
  }, [queryForm]);

  /** 商品选中/反选 */
  const onSelectGoods = useCallback(
    (items: Array<MarketGoodsSpuCardVO>, checked: boolean) => {
      if (checked) {
        // 选中: 添加不存在的商品
        setSelectedGoods((prev) => {
          const newItems = items.filter(
            (item) =>
              !prev.some(
                (selected) =>
                  selected.marketGoodsSpuId === item.marketGoodsSpuId,
              ),
          );
          return [...prev, ...newItems];
        });
      } else {
        // 取消选中: 移除已存在的商品
        const itemIds = items.map((item) => item.marketGoodsSpuId);
        setSelectedGoods((prev) =>
          prev.filter((item) => !itemIds.includes(item.marketGoodsSpuId)),
        );
      }
    },
    [],
  );

  const onSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        if (allCandidateGoods?.length) {
          setSelectedGoods(allCandidateGoods);
        }
      } else {
        setSelectedGoods([]);
      }
    },
    [allCandidateGoods],
  );

  const renderListItem = useCallback(
    (record: BmsMarketGoodsCandidatePoolListDTO) => {
      return (
        <div className="bg-white px-base pb-base">
          <GoodsCandidateCard
            record={record}
            selectedGoods={selectedGoods}
            onSelect={onSelectGoods}
            reloadCandidatePoolList={reloadCandidatePoolList}
            mutateApplyCooperation={mutateApplyCooperation}
            mutateRemoveGoods={mutateRemoveGoods}
          />
        </div>
      );
    },
    [
      mutateApplyCooperation,
      mutateRemoveGoods,
      onSelectGoods,
      reloadCandidatePoolList,
      selectedGoods,
    ],
  );

  return (
    <Flex
      className={twMerge(
        'h-full w-full overflow-clip bg-layout',
        styles.roundedStyles,
      )}
      vertical
      align="center"
    >
      <Flex
        className="w-full overflow-y-auto overflow-x-clip"
        vertical
        flex={1}
        align="center"
      >
        <Flex
          className="sticky left-0 top-0 z-50 w-full"
          vertical
          align="center"
        >
          <div className="w-full">
            <MarketHeader />
          </div>

          <Flex
            vertical
            style={{
              width: pageContainerMinWidth,
            }}
          >
            <ListHeader
              form={queryForm}
              selectedGoods={selectedGoods}
              allCandidateGoods={allCandidateGoods}
              platformRolloutRef={platformRolloutRef}
              onQuery={onQuery}
              onReset={onReset}
              setSelectedGoods={setSelectedGoods}
              onSelectAll={onSelectAll}
              reloadCandidatePoolList={reloadCandidatePoolList}
              mutateRemoveGoods={mutateRemoveGoods}
            />
          </Flex>
        </Flex>

        <List
          className="flex-1 rounded-b-lg bg-white pt-base"
          style={{ width: pageContainerMinWidth }}
          dataSource={candidatePoolList}
          renderItem={(record) => {
            return renderListItem(record);
          }}
          rowKey={(record) => record.distributionMallId}
          loading={candidatePoolListLoading}
        />

        <div className="mt-sm w-full bg-white">
          <MarketFooter />
        </div>
      </Flex>

      <PlatformRollout
        ref={platformRolloutRef}
        rolloutWay={PlatformRolloutWayEnum['选品市场待选品库']}
        maskArea="body"
        authCheck
      />
    </Flex>
  );
};

export default GoodsCandidatePoolScreen;
