import {
  CheckOutlined,
  CloseOutlined,
  Flex,
  Input,
  LoadingOutlined,
  msgWarn,
  type InputProps,
} from '@slt/base-ui';
import { useCallback, useState } from 'react';

type Props = {
  /** 业务文案 */
  businessText?: string;
  /** 回显选项内容 */
  defaultValue?: string;
  /** 保存时loading */
  loading?: boolean;
  /** 保存 */
  onOk?: (value: string) => void;
  /** 取消保存 */
  onCancel?: () => void;
  /** 输入框配置 */
  inputConfig?: InputProps;
};

export const OptionLabelInput = (props: Props) => {
  const {
    defaultValue = '',
    businessText = '',
    loading,
    inputConfig,
    onOk,
    onCancel,
  } = props;
  const [value, setValue] = useState(defaultValue);

  const handleOk = useCallback(() => {
    if (value?.trim()) {
      onOk?.(value);
      setValue('');
    } else {
      msgWarn(`请输入${businessText}名称`);
    }
  }, [businessText, value, onOk]);

  const handleCancel = useCallback(() => {
    setValue('');
    onCancel?.();
  }, [onCancel]);

  return (
    <Input
      allowClear
      size="small"
      placeholder="请输入"
      value={value}
      maxLength={10}
      suffix={
        <Flex gap={8}>
          {loading ? (
            <LoadingOutlined className="text-info" />
          ) : (
            <>
              <CheckOutlined className="text-info" onClick={handleOk} />
              <CloseOutlined className="text-error" onClick={handleCancel} />
            </>
          )}
        </Flex>
      }
      onChange={(e) => setValue(e.target.value)}
      onPressEnter={handleOk}
      {...inputConfig}
    />
  );
};
