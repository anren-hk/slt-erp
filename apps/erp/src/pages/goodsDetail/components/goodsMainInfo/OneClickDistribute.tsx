import { useUserInfo } from '@/store/system';
import { Button, Modal, msgWarn, Typography } from '@slt/base-ui';
import { getValidatedValue, type CommonRecord } from '@slt/base-utils';
import { ApplyCooperationModal } from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicPlatformRolloutAuthCheck,
  basicSupplierMerchantApplyCooperation,
} from '@slt/services';
import { CooperativeStatusEnum } from '@slt/utils';
import { useCallback, type ReactNode } from 'react';
import { useGoodsDetailContext } from '../goodsDetailProvider/GoodsDetailProvider';

type Props = {
  data: {
    /** 对方供应商id，用于申请合作调用 */
    targetSupplierId: string;
    marketGoodsSpuId: string;
    targetSupplierName: string;
    platformDistributionSpuId: string | undefined;
    targetTenantId: string | undefined;
  };
  onApplySuccess?: () => void;
};

export const OneClickDistribute = (props: Props) => {
  const {
    data: {
      targetSupplierId,
      targetSupplierName,
      platformDistributionSpuId,
      targetTenantId,
    },
    onApplySuccess,
  } = props;

  const { platformRolloutRef } = useGoodsDetailContext();
  const userInfo = useUserInfo();

  const { mutate: mutateRolloutAuthCheck } = useMutation(
    basicPlatformRolloutAuthCheck,
  );

  /** 铺货前校验 */
  const onBeforeRollout = useCallback(async () => {
    if (String(targetTenantId) === String(userInfo?.tenantId)) {
      msgWarn('不允许对自己商城的商品操作');
      return false;
    }

    if (!platformDistributionSpuId) {
      msgWarn('参数错误');
      return false;
    }

    const { success, data } = await mutateRolloutAuthCheck({
      platformDistributionSpuIds: [platformDistributionSpuId],
    });
    if (success && data?.checkResult) {
      const result = Object.values(data.checkResult).at(0);
      const { valid, cooperationStatus, supplierName, reason } = result ?? {};

      if (cooperationStatus === CooperativeStatusEnum['未合作']) {
        return true;
      }

      if (!valid) {
        let content: ReactNode;
        switch (cooperationStatus) {
          case CooperativeStatusEnum['待授权']: {
            content = (
              <Typography.Text>
                您当前已经向
                <Typography.Text className="text-primary">
                  【{getValidatedValue(supplierName)}】
                </Typography.Text>
                申请了合作，请等待对方审核通过后才可操作
              </Typography.Text>
            );
            break;
          }
          default: {
            content = null;
            break;
          }
        }

        Modal.info({ title: '温馨提示', content: content || reason });
        return false;
      } else {
        platformRolloutRef?.current?.begin({
          targetIds: [platformDistributionSpuId],
        });
        return false;
      }
    } else {
      // 判断出错
      return false;
    }
  }, [
    mutateRolloutAuthCheck,
    platformDistributionSpuId,
    platformRolloutRef,
    targetTenantId,
    userInfo?.tenantId,
  ]);

  /** 提交申请合作确认 */
  const handleConfirm = async (params: CommonRecord) => {
    const response = await net.fetch(
      basicSupplierMerchantApplyCooperation({
        supplierTenantId: targetSupplierId,
        distributorTenantContact: params.contact ?? '',
        distributorTenantMobile: params.mobile ?? '',
        distributorTenantApplyInfo: params.applyInfo ?? '',
      }),
    );
    if (response.success) {
      onApplySuccess?.();
    }
    return response.success;
  };

  return (
    <ApplyCooperationModal
      customName={targetSupplierName}
      onBeforeTrigger={onBeforeRollout}
      onConfirm={handleConfirm}
      trigger={<Button type="primary">一键铺货</Button>}
      maskArea="body"
    />
  );
};
