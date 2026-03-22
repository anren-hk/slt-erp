import { Flex, Typography } from '@slt/base-ui';
import type { ReactNode } from 'react';

interface Props {
  extra?: (value: Array<{ label: string; value: string }>) => ReactNode;
  value?: Array<{ label: string; value: string }>;
  onClickEdit?: () => void;
}

export const GoodsCategoryDisplay = ({ extra, value, onClickEdit }: Props) => {
  if (!value) {
    return null;
  }

  return (
    <Flex gap={4} align="center">
      <Typography.Text className="leading-8 text-black/65">
        {value.map((item) => item.label).join(' > ')}
      </Typography.Text>
      {extra?.(value)}
      {onClickEdit ? (
        <Typography.Link className="leading-8" onClick={onClickEdit}>
          修改分类
        </Typography.Link>
      ) : null}
    </Flex>
  );
};
