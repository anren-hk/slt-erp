import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { routerMap } from '@/router/routerMap';
import { message, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { CandidatePoolAddWay } from '@slt/services';
import {
  bmsMarketGoodsCandidatePoolAddDistribution,
  bmsMarketGoodsCandidatePoolCheck,
} from '@slt/services';
import { windowOpen } from '@slt/utils';
import {
  forwardRef,
  Fragment,
  useCallback,
  useImperativeHandle,
  useRef,
  type PropsWithChildren,
} from 'react';
import {
  BatchAddConfirmModal,
  type BatchAddConfirmModalRef,
} from './BatchAddConfirmModal';

type Props = {
  addWay: CandidatePoolAddWay;
  reload?: () => void;
};

export type BatchAddDistributionRef = {
  begin: (marketGoodsSpuIds: Array<string>) => Promise<void>;
};

/**
 * @description 批量加分销
 * @author anye
 * @date 2025-02-19
 */
export const BatchAddDistribution = forwardRef<
  BatchAddDistributionRef,
  PropsWithChildren<Props>
>((props, ref) => {
  const { addWay, children, reload } = props;

  const marketGoodsSpuIdsRef = useRef<Array<string>>([]);
  const batchAddConfirmModalRef = useRef<BatchAddConfirmModalRef>(null);

  const [inviteParams] = useIsExistInviteParams();

  const { mutate: mutateCandidatePoolCheck } = useMutation(
    bmsMarketGoodsCandidatePoolCheck,
  );

  const { mutate: mutateAddDistribution } = useMutation(
    bmsMarketGoodsCandidatePoolAddDistribution,
  );

  /** 加入分销 */
  const confirmBatchAddDistribution = useCallback(
    async (spuIdList: Array<string>) => {
      const ids = spuIdList.join(',');
      const { data } = await mutateAddDistribution({ ids, ...inviteParams });

      if (data) {
        message.success(
          <Typography.Text>
            已成功加入&nbsp;{spuIdList.length}&nbsp;个分销商品，可以在【
            <Typography.Link
              onClick={() => {
                windowOpen({ route: routerMap.distributionGoodsMgmt.route });
              }}
            >
              商品 - 分销商品管理
            </Typography.Link>
            】中查看
          </Typography.Text>,
        );

        reload?.();
      }
    },
    [mutateAddDistribution, inviteParams, reload],
  );

  const checkCooperativeStatus = useCallback(async () => {
    const marketGoodsSpuIds = marketGoodsSpuIdsRef.current.join(',');

    const { data } = await mutateCandidatePoolCheck({
      addWay,
      marketGoodsSpuIds,
    });

    return data;
  }, [addWay, mutateCandidatePoolCheck]);

  const onContinue = useCallback(
    async (marketGoodsSpuIds: Array<string>) => {
      await confirmBatchAddDistribution(marketGoodsSpuIds);
    },
    [confirmBatchAddDistribution],
  );

  /** 执行加分销 */
  const begin = useCallback(
    async (spuIds: Array<string>) => {
      marketGoodsSpuIdsRef.current = spuIds;

      const preCheckData = await checkCooperativeStatus();

      if (preCheckData?.illegalCount) {
        batchAddConfirmModalRef.current?.showModal(preCheckData);
      } else {
        onContinue(spuIds);
      }
    },
    [checkCooperativeStatus, onContinue],
  );

  useImperativeHandle(ref, () => ({ begin }));

  return (
    <Fragment>
      {children}

      <BatchAddConfirmModal ref={batchAddConfirmModalRef} onOk={onContinue} />
    </Fragment>
  );
});
