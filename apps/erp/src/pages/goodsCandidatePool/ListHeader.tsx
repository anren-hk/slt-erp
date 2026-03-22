import {
  BatchAddDistribution,
  type BatchAddDistributionRef,
  type PlatformRolloutRef,
} from '@/components/biz';
import { useGetCandidatePoolCount } from '@/components/biz/marketWrapper/hooks/useGetCandidatePoolCount';
import {
  Button,
  Checkbox,
  Flex,
  message,
  Modal,
  Space,
  Typography,
  type NewFormInstance,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { type NetQueryDataType } from '@slt/net-query';
import {
  CandidatePoolAddWay,
  type BmsMarketGoodsCandidatePoolListDTO,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import { defaultEmptySelectMessage } from '@slt/utils';
import { useCallback, useMemo, useRef, type RefObject } from 'react';
import { twMerge } from 'tailwind-merge';
import { ConditionalQuery } from './ConditionalQuery';

type Props = {
  form: NewFormInstance<CommonRecord>;
  selectedGoods: Array<MarketGoodsSpuCardVO>;
  allCandidateGoods: Array<MarketGoodsSpuCardVO>;
  platformRolloutRef: RefObject<PlatformRolloutRef>;
  onQuery: (values: CommonRecord) => void;
  onReset: () => void;
  onSelectAll: (checked: boolean) => void;
  reloadCandidatePoolList: () => Promise<
    NetQueryDataType<Array<BmsMarketGoodsCandidatePoolListDTO>>
  >;
  mutateRemoveGoods: (data: {
    ids: string;
  }) => Promise<NetQueryDataType<boolean>>;
  setSelectedGoods: React.Dispatch<
    React.SetStateAction<MarketGoodsSpuCardVO[]>
  >;
};

/**
 * @description 我的待选品库 - 列头
 * @author anye
 * @date 2024-12-03
 */
export const ListHeader = (props: Props) => {
  const {
    form,
    selectedGoods,
    allCandidateGoods,
    platformRolloutRef,
    onQuery,
    onReset,
    onSelectAll,
    reloadCandidatePoolList,
    mutateRemoveGoods,
    setSelectedGoods,
  } = props;

  const batchAddDistributionRef = useRef<BatchAddDistributionRef>(null);

  const { reload: reloadCandidatePoolCount } = useGetCandidatePoolCount();

  const allChecked = useMemo(() => {
    if (!selectedGoods.length || !allCandidateGoods.length) {
      return false;
    }

    return selectedGoods.length === allCandidateGoods.length;
  }, [allCandidateGoods.length, selectedGoods.length]);

  const indeterminate = useMemo(() => {
    if (!allCandidateGoods.length) {
      return false;
    }

    return (
      selectedGoods.length > 0 &&
      selectedGoods.length < allCandidateGoods.length
    );
  }, [allCandidateGoods.length, selectedGoods.length]);

  const onClickBatchRemove = useCallback(() => {
    if (!selectedGoods.length) {
      message.info('请先勾选数据');
      return;
    }

    const confirm = async () => {
      const ids = selectedGoods.map((r) => r.marketGoodsSpuId).join(',');
      const { data } = await mutateRemoveGoods({ ids });

      if (data) {
        message.success('已成功移除所选商品');
        reloadCandidatePoolList();
        reloadCandidatePoolCount();
        setSelectedGoods([]);
      }
    };

    Modal.confirm({
      title: '温馨提示',
      content: `已选${selectedGoods.length}个商品，是否全部移除待选品库？`,
      onOk: confirm,
    });
  }, [
    mutateRemoveGoods,
    reloadCandidatePoolCount,
    reloadCandidatePoolList,
    selectedGoods,
    setSelectedGoods,
  ]);

  const onClickRollout = useCallback(() => {
    if (!selectedGoods.length) {
      message.info(defaultEmptySelectMessage);
      return;
    }

    const targetIds = selectedGoods.map((r) => r.platformDistributionSpuId);

    platformRolloutRef.current?.begin({ targetIds });
  }, [platformRolloutRef, selectedGoods]);

  const renderTitle = useCallback(
    (title: string, flex: number, isFirst = false) => {
      return (
        <Flex
          className={twMerge(!isFirst && 'border-l border-solid border-split')}
          vertical={false}
          align="center"
          justify="center"
          flex={flex}
        >
          <Typography.Text className="text-base font-strong">
            {title}
          </Typography.Text>
        </Flex>
      );
    },
    [],
  );

  const tableHeader = useMemo(() => {
    return (
      <Flex
        className="bg-fill-after py-base pl-sm pr-xl"
        vertical={false}
        align="center"
        gap={24}
      >
        <Flex vertical={false} flex={1} align="center">
          <Checkbox
            checked={allChecked}
            indeterminate={indeterminate}
            onChange={(e) => {
              onSelectAll(e.target.checked);
            }}
          />

          {renderTitle('商品信息', 1, true)}
        </Flex>
        {renderTitle('分销价（元）', 0.5)}
        {renderTitle('定价（元）', 0.5)}
        {renderTitle('折扣', 0.5)}
        {renderTitle('库存', 0.5)}
        {renderTitle('资料完善禁售平台', 1)}
        {renderTitle('运费', 0.5)}
        {renderTitle('操作', 0.5)}
      </Flex>
    );
  }, [allChecked, indeterminate, onSelectAll, renderTitle]);

  return (
    <Flex className="bg-layout pt-sm" vertical>
      <ConditionalQuery form={form} onQuery={onQuery} onReset={onReset} />

      <Space className="mt-sm rounded-t-lg bg-white p-sm">
        <Typography.Text>
          已选商品数&nbsp;
          <Typography.Text className="text-primary">
            {selectedGoods.length}
          </Typography.Text>
        </Typography.Text>
        <Button type="primary" onClick={onClickRollout}>
          批量铺货
        </Button>
        <BatchAddDistribution
          ref={batchAddDistributionRef}
          addWay={CandidatePoolAddWay['待选品库']}
          reload={() => {
            reloadCandidatePoolList();
            reloadCandidatePoolCount();
            setSelectedGoods([]);
          }}
        >
          <Button
            type="primary"
            onClick={() => {
              if (!selectedGoods.length) {
                message.info('请勾选商品');
                return;
              }

              const marketGoodsSpuIds = selectedGoods.map(
                (r) => r.marketGoodsSpuId,
              );
              batchAddDistributionRef.current?.begin(marketGoodsSpuIds);
            }}
          >
            批量加分销
          </Button>
        </BatchAddDistribution>
        <Button type="default" onClick={onClickBatchRemove}>
          批量移除
        </Button>
      </Space>

      {tableHeader}
    </Flex>
  );
};
