import { Button, Flex, Tag } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { ApplyCooperationModal } from '@slt/biz-ui';
import { CandidateStatus } from '@slt/services';
import type { CooperativeStatusEnum } from '@slt/utils';
import { useMemo } from 'react';
import { AddCandidateButton } from './AddCandidateButton';

type AddDistributionProps = {
  data: {
    customerName: string;
    /** 选品状态 */
    candidateStatus?: CandidateStatus;
    platformDistributionSpuId: string;
    cooperateStatus?: CooperativeStatusEnum;
  };
  /** 触发加分销按钮点击事件 */
  onAddDistribution?: () => Promise<boolean>;
  onApplyCooperation: (params: CommonRecord) => Promise<boolean>;
  onAddCandidate?: () => void;
  onBeforeRollout: (
    platformDistributionSpuId: string,
  ) => Promise<boolean> | boolean;
};

/**
 * 加分销按钮
 * - 未合作，显示合作弹窗
 * - 待授权，显示待授权提示弹窗
 * - 已授权，触发加分销按钮点击事件
 */
export const AddDistribution = (props: AddDistributionProps) => {
  const {
    data: {
      candidateStatus,
      customerName,
      platformDistributionSpuId,
      cooperateStatus,
    },
    onAddDistribution,
    onApplyCooperation,
    onAddCandidate,
    onBeforeRollout,
  } = props;

  const rolloutButton = useMemo(() => {
    return (
      <ApplyCooperationModal
        onBeforeTrigger={() => onBeforeRollout(platformDistributionSpuId)}
        trigger={
          <Button type="primary" size="small">
            铺货
          </Button>
        }
        customName={customerName}
        onConfirm={onApplyCooperation}
        maskArea="body"
      />
    );
  }, [
    customerName,
    onApplyCooperation,
    onBeforeRollout,
    platformDistributionSpuId,
  ]);

  const addDistributionButton = useMemo(() => {
    if (candidateStatus === CandidateStatus.Selected) {
      return <div className="hidden">placeholder</div>;
    }

    return (
      <ApplyCooperationModal
        onBeforeTrigger={onAddDistribution}
        trigger={<Button size="small">+分销</Button>}
        customName={customerName}
        onConfirm={onApplyCooperation}
        maskArea="body"
      />
    );
  }, [candidateStatus, customerName, onAddDistribution, onApplyCooperation]);

  const addCandidateButton = useMemo(() => {
    if (candidateStatus === CandidateStatus.Selected) {
      return (
        <Tag className="m-0" color="success">
          已选品
        </Tag>
      );
    } else {
      return (
        <AddCandidateButton
          type={
            candidateStatus === CandidateStatus.Unselected ? 'add' : 'remove'
          }
          onClick={onAddCandidate}
        />
      );
    }
  }, [candidateStatus, onAddCandidate]);

  return (
    <Flex className="w-full" flex={1} justify="space-between">
      <Flex vertical={false} align="center" gap={8}>
        {rolloutButton}
        {addDistributionButton}
      </Flex>
      <Flex onClick={(e) => e.stopPropagation()}>{addCandidateButton}</Flex>
    </Flex>
  );
};
