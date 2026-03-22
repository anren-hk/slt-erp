import {
  Modal,
  Flex,
  Button,
  Checkbox,
  Input,
  Space,
  QuestionCircleFilled,
  Tooltip,
} from '@slt/base-ui';
import { useMerchantRelationSave } from '@/hooks/bizHooks';
import { MerchantType } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useRef, useState } from 'react';

// TODO ,这里组件需要和【PC端】【分销商城】：分销商城管理增加“推广商城”功能  复用，后续可能更改
type Props = {
  reload: () => void;
};

const InviteDistributorModal = ({ reload }: Props) => {
  const [copySuccess, setCopySuccess] = useState(false);

  const { styles } = useStyles();
  const { handleInitForm } = useMerchantRelationSave(
    MerchantType.DISTRIBUTOR,
    reload,
  );

  const containerRef = useRef<HTMLDivElement>(null);

  // 复制链接的处理函数
  const handleCopy = () => {
    const inputElement = containerRef.current?.querySelector('input');
    if (inputElement) {
      navigator.clipboard.writeText(inputElement.value).then(
        () => {
          setCopySuccess(true); // 成功时设置状态
          setTimeout(() => setCopySuccess(false), 2000); // 2秒后清除复制成功提示
        },
        () => {
          setCopySuccess(false); // 失败时清除状态
        },
      );
    }
  };

  return (
    <Modal
      type="view"
      title="邀请客户"
      size="l"
      trigger={<Button type="primary">邀请客户</Button>}
      onBeforeTrigger={handleInitForm}
      footer={false}
    >
      <Flex className="h-full w-full overflow-hidden">
        <Flex
          vertical
          ref={containerRef}
          className="h-full w-full overflow-auto"
          gap={10}
        >
          <div className={styles.invite_notice}>
            <p>1.邀请客户成功后，将自动创建一条业务用途为线上分销的客户</p>
            <p>
              2.若邀请的客户在系统内已手动创建，请将原数据停用，并将原数据的未处理账务手动调整为新增客户的期初账务
            </p>
          </div>
          <div className={styles.invite_content}>
            <span className={styles.invite_title}>推广渠道</span>
            <div className={styles.checkbox_with_tooltip}>
              <Checkbox>绑定推广渠道</Checkbox>
              <Tooltip title="prompt text">
                <QuestionCircleFilled />
              </Tooltip>
            </div>

            <div className={styles.checkbox_with_tooltip}>
              <Checkbox>合作需要二次审核</Checkbox>
              <Tooltip title="prompt text">
                <QuestionCircleFilled />
              </Tooltip>
            </div>
          </div>

          <div className={styles.invite_content}>
            <span className={styles.invite_title}>邀请链接</span>
            <Space.Compact style={{ width: '80%' }}>
              <Input />
              <Button type="primary" onClick={handleCopy}>
                {copySuccess ? '复制成功' : '复制链接'}
              </Button>
            </Space.Compact>
          </div>
        </Flex>
      </Flex>
    </Modal>
  );
};

export default InviteDistributorModal;

const useStyles = createStyles(({ token, css }) => ({
  invite_notice: css`
    padding: ${token.paddingSM}px ${token.paddingXS}px;
    border: 3px solid #fbc458;
    background-color: #fef4e6;
  `,

  invite_content: css`
    display: flex;
    align-items: center;
  `,

  invite_title: css`
    margin-right: ${token.paddingSM}px;
  `,
  checkbox_with_tooltip: css`
    display: flex;
    align-items: center;
    margin-right: ${token.paddingLG}px;
  `,
}));
