import React, { cloneElement, useState } from 'react';
import {
  Modal,
  Input,
  Button,
  Flex,
  CheckCircleFilled,
  CloseCircleFilled,
  Typography,
  msgWarn,
} from '@slt/base-ui';
import { useStyles } from './style';
import { omsAfterSaleStrategyVerify } from '@slt/services';
import { useMutation } from '@slt/net-query';

interface StrategyValidateProps {
  onSuccess?: (code: string) => void;
  trigger?: React.ReactNode;
  authId?: string;
  id: string;
}

enum ValidationStatus {
  NONE = 'none',
  SUCCESS = 'success',
  ERROR = 'error',
}

const StrategyValidate: React.FC<StrategyValidateProps> = ({
  onSuccess,
  trigger = <Typography.Link>验证</Typography.Link>,
  id,
}) => {
  const { styles } = useStyles();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<ValidationStatus>(ValidationStatus.NONE);
  const [visible, setVisible] = useState(false);
  const { mutate: verifyStrategy } = useMutation(omsAfterSaleStrategyVerify);
  const [successText, setSuccessText] = useState('');
  const [errorText, setErrorText] = useState('');

  // 模拟验证逻辑
  const handleValidate = async () => {
    if (!code.trim()) {
      msgWarn('请输入售后单号');
      return;
    }

    const res = await verifyStrategy({
      id,
      afterSaleOrderId: code,
    });
    // 这里只是一个示例，实际应该调用 API 进行验证
    if (res.success) {
      setStatus(ValidationStatus.SUCCESS);
      setSuccessText(res.data ?? '命中策略，验证通过');
      onSuccess?.(code);
    } else {
      setStatus(ValidationStatus.ERROR);
      setErrorText(res.message ?? '未命中策略');
    }
  };

  const handleReset = () => {
    setCode('');
    setStatus(ValidationStatus.NONE);
  };

  const handleOpen = () => {
    setVisible(true);
  };

  const handleClose = () => {
    setVisible(false);
    handleReset();
  };

  const renderResult = () => {
    if (status === ValidationStatus.NONE) {
      return null;
    }

    if (status === ValidationStatus.SUCCESS) {
      return (
        <Flex
          vertical
          gap={8}
          className={`${styles.resultBox} ${styles.successBox}`}
        >
          <CheckCircleFilled
            className={`${styles.icon} ${styles.successIcon}`}
          />
          <Typography.Text
            title={successText || '命中策略'}
            className="text-strong line-clamp-3 max-w-full text-ellipsis break-all text-lg font-strong"
          >
            {successText || '命中策略'}
          </Typography.Text>
        </Flex>
      );
    } else {
      return (
        <Flex
          vertical
          gap={8}
          align="center"
          className={` ${styles.errorBox} ${styles.resultBox}`}
        >
          <CloseCircleFilled className={`${styles.icon} ${styles.errorIcon}`} />

          <Typography.Text
            /***自动换行 最多三行 */
            title={errorText || '未命中策略'}
            className="text-strong line-clamp-3 max-w-full text-ellipsis break-all text-lg font-strong"
          >
            {errorText || '未命中策略'}
          </Typography.Text>
        </Flex>
      );
    }
  };

  return (
    <>
      {cloneElement(trigger as React.ReactElement, {
        onClick: handleOpen,
      })}
      <Modal
        destroyOnClose
        open={visible}
        onCancel={handleClose}
        title="验证策略"
        type="edit"
        okType="primary"
        okButtonProps={{
          style: {
            display: 'none',
          },
        }}
        cancelText="关闭"
      >
        <div className={styles.content}>
          <div className={styles.inputRow}>
            <Input
              placeholder="输入售后单号等验证是否命中策略"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={styles.input}
            />
            <Button type="primary" onClick={handleValidate}>
              验证
            </Button>
          </div>
          {renderResult()}
        </div>
      </Modal>
    </>
  );
};

export default StrategyValidate;
