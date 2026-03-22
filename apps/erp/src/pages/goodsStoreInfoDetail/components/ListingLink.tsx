import { useMemo } from 'react';
import { Flex, Form, Input, Typography } from '@slt/base-ui';
import { findImages } from '@slt/services';
import type { DataImageNumberType } from '@slt/utils';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';

interface Props {
  value?: string;
  onChange?: (value: string) => void;
  onApply?: (data: { url: string; urlType: DataImageNumberType }[]) => void;
  formName?: string;
  /** 是否禁用，默认为false */
  disabled?: boolean;
}

export const ListingLink = (props: Props) => {
  const {
    value,
    onChange,
    onApply,
    formName = 'listingLink',
    disabled = false,
  } = props;

  const form = Form.useFormInstance();
  const error = form.getFieldError(formName);

  const {
    data: { data, message } = {},
    loading: isLoading,
    runAsync,
  } = useRequest(() => net.fetch(findImages({ urlPath: value || '' })), {
    manual: true,
  });

  const handleBlur = () => {
    if (value) {
      runAsync();
    }
  };

  const renderMatchContent = useMemo(() => {
    if (isLoading) {
      return <Typography.Text>正在抓图...</Typography.Text>;
    }

    if (!!value && !data && message) {
      return (
        <Typography.Text className="text-error">
          抓图失败 失败原因：{message}
        </Typography.Text>
      );
    }

    if (data) {
      return (
        <Flex gap={8}>
          <Typography.Text>已抓取到图片</Typography.Text>
          <Typography.Link onClick={() => onApply?.(data)}>
            立即应用
          </Typography.Link>
        </Flex>
      );
    }

    return null;
  }, [isLoading, value, data, message, onApply]);

  return (
    <Flex vertical className="relative">
      <Input
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder="仅支持输入http或https格式的链接，输入后即时通过链接进行抓图"
        onBlur={handleBlur}
        disabled={disabled}
      />
      {!error.length ? (
        <Flex className="absolute bottom-[-20px]">{renderMatchContent}</Flex>
      ) : null}
    </Flex>
  );
};
