import { Modal, Typography } from '@slt/base-ui';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => ({
  content: css`
    max-height: 60vh;
    overflow-y: auto;
    padding: 0 16px;
  `,
  important: css`
    margin: 16px 0;
    padding: 12px;
    background-color: ${token.colorErrorBg};
    border: 1px solid ${token.colorErrorBorder};
    border-radius: ${token.borderRadius}px;
  `,
  warning: css`
    margin: 16px 0;
    padding: 12px;
    background-color: ${token.colorWarningBg};
    border: 1px solid ${token.colorWarningBorder};
    border-radius: ${token.borderRadius}px;
  `,
  hint: css`
    margin-top: 24px;
    text-align: center;
  `,
}));

interface DisclaimerModalProps {
  open: boolean;
  onOk: () => void;
  onCancel: () => void;
}

const DisclaimerModal: React.FC<DisclaimerModalProps> = ({
  open,
  onOk,
  onCancel,
}) => {
  const { styles } = useStyles();

  return (
    <Modal
      title="售后自动化策略免责声明"
      open={open}
      onCancel={onCancel}
      onOk={onOk}
      okText="接受"
      cancelText="取消"
      width={800}
      type="view"
    >
      <div className={styles.content}>
        <Typography.Title level={5}>一、背景</Typography.Title>
        <Typography.Paragraph>
          商家当前处理售后问题，完全依赖手动审核售后单，耗时长，效率低。大部分商家会在大促期间遇到售后退款高峰，为了解决这个问题，现在商家可以使用售后自动化策略，自己配置退货退款的策略，当用户申请售后时，若命中这些策略，可以快速高效地自动处理售后退款任务。商家不必在额外调配更多的人力在售后环节，不再担忧DSR评分下降。
        </Typography.Paragraph>

        <Typography.Title level={5}>二、免责声明内容</Typography.Title>
        <Typography.Paragraph>
          售后自动化策略是一款为商家免费提供的【可手动批量处理或配置自动化策略】自动处理售后的工具。商家日常处理的退款任务中有很多是可按固定业务规则处理且风险较小，自动化工具可按照这些业务规则自动处理售后，减少商家售后的压力，降低售后退款时长。
        </Typography.Paragraph>

        <Typography.Paragraph>
          您可以登录【书链通ERP-销售-售后自动化策略】页面，参考【售后自动化策略操作手册】，使用售后自动化策略为您快速高效地自动处理售后任务。
        </Typography.Paragraph>

        <Typography.Paragraph className={styles.important}>
          商家理解并同意：【系统对使用本工具的订单进行自动退款，自动审核通过退货申请等操作，是基于商家的授权，订单退款后，商家应立即停止处理该订单的备货、发货等工作，并自行承担相应的后果以及可能发生的任何损失，书链通对此不承担任何责任。】
        </Typography.Paragraph>

        <Typography.Paragraph type="warning" className={styles.warning}>
          风险提示：为了降低风险，保证策略的合理性，请您完成策略配置后务必进行策略校验。
        </Typography.Paragraph>
      </div>
    </Modal>
  );
};

export default DisclaimerModal;
