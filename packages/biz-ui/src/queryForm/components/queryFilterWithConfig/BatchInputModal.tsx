import { useState, type ReactNode } from 'react';
import {
  Button,
  DeleteOutlined,
  EllipsisOutlined,
  Flex,
  Input,
  Modal,
  Typography,
  type OnCancel,
} from '@slt/base-ui';

type Props = {
  label: ReactNode;
  value?: string[];
  /**是否禁用 */
  disabled?: boolean;
  onChange?: (value: string[] | undefined) => void;
};

/**
 * @deprecated 请使用@slt/base-ui中的BatchInputModal
 */
export const BatchInputModal = (props: Props) => {
  const { disabled = false, label, onChange, value } = props;
  const [batchValue, setBatchValue] = useState('');

  const handleInitValue = () => {
    setBatchValue(Array.isArray(value) ? value.join(',') : value || '');
    return !disabled;
  };

  const handleOk = (cb: OnCancel, e: React.MouseEvent<HTMLElement>) => {
    onChange?.(
      batchValue
        ? batchValue
            ?.replaceAll(',', '\n')
            ?.split('\n')
            .filter((str) => !!str.trim())
        : undefined,
    );
    cb(e);
  };

  const renderFooter = (onCancel: OnCancel) => {
    return (
      <Flex justify="space-between">
        <Flex
          gap={4}
          align="center"
          className="cursor-pointer text-primary"
          onClick={() => setBatchValue('')}
        >
          <DeleteOutlined />
          <Typography.Link>清空</Typography.Link>
        </Flex>
        <Flex align="center" gap={8}>
          <Button onClick={onCancel}>取消</Button>
          <Button type="primary" onClick={(e) => handleOk(onCancel, e)}>
            确定
          </Button>
        </Flex>
      </Flex>
    );
  };

  const extraDesc =
    label === ' ' || !label
      ? '多个值以逗号分隔或每行一个'
      : `多个${label}，以逗号分隔或每行一个${label}`;

  return (
    <Modal
      type="edit"
      title={`请输入${label}`}
      trigger={<EllipsisOutlined className="pl-[4px] pr-[4px]" />}
      onBeforeTrigger={handleInitValue}
      footer={renderFooter}
    >
      <Flex vertical gap={16}>
        <Typography.Text type="secondary">{extraDesc}</Typography.Text>
        <Input.TextArea
          value={batchValue}
          onChange={(e) => setBatchValue(e.target.value)}
          placeholder={`请输入${label}`}
          autoSize={{ minRows: 10, maxRows: 10 }}
        />
      </Flex>
    </Modal>
  );
};
