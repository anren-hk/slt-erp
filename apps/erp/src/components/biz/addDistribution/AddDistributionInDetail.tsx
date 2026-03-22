import { Button, Flex, Tag } from '@slt/base-ui';
import { ApplyCooperationModal } from '@slt/biz-ui';
import { CandidateStatus } from '@slt/services';

type AddDistributionProps = {
  data: {
    customerName: string;
    /** 选品状态 */
    candidateStatus?: CandidateStatus;
  };
  /** 触发加分销按钮点击事件 */
  onAddDistribution: () => Promise<boolean>;
  onApplyCooperation: (params: Record<string, any>) => Promise<boolean>;
  onAddCandidate?: () => void;
};

/**
 * 加分销按钮
 * - 未合作，显示合作弹窗
 * - 待授权，显示待授权提示弹窗
 * - 已授权，触发加分销按钮点击事件
 */
export const AddDistributionInDetail = (props: AddDistributionProps) => {
  const {
    data: { candidateStatus, customerName },
    onAddDistribution,
    onApplyCooperation,
    onAddCandidate,
  } = props;

  const renderAddDistributionButton = () => {
    if (candidateStatus === CandidateStatus.Selected) {
      return <div className="hidden">placeholder</div>;
    }

    return (
      <ApplyCooperationModal
        onBeforeTrigger={onAddDistribution}
        trigger={
          <Button
            color="primary"
            variant="filled"
            className="border border-solid border-primary-border"
          >
            加分销
          </Button>
        }
        customName={customerName}
        onConfirm={onApplyCooperation}
        maskArea="body"
      />
    );
  };

  const renderAddCandidateButton = () => {
    if (candidateStatus === CandidateStatus.Selected) {
      return (
        <Tag className="m-0 h-[32px] px-[16px] leading-[32px]" color="success">
          已选品
        </Tag>
      );
    } else {
      return candidateStatus === CandidateStatus.Unselected ? (
        <Button
          key="add"
          color="primary"
          variant="filled"
          className="border border-solid border-primary-border"
          onClick={onAddCandidate}
        >
          加待选品
        </Button>
      ) : (
        <Button
          key="remove"
          color="default"
          variant="outlined"
          onClick={onAddCandidate}
        >
          移除待选品
        </Button>
      );
    }
  };

  return (
    <Flex
      className="w-full"
      flex={1}
      gap={8}
      justify="space-between"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <Flex>{renderAddDistributionButton()}</Flex>
      <Flex>{renderAddCandidateButton()}</Flex>
    </Flex>
  );
};
