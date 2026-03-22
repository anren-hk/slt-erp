import { Tag } from '@slt/base-ui';
import { CooperativeStatusEnum } from '@slt/utils';
import { useMemo } from 'react';

export const CooperationTag = (props: {
  cooperationStatus?: CooperativeStatusEnum;
}) => {
  const { cooperationStatus } = props;
  const tag = useMemo(() => {
    switch (cooperationStatus) {
      case CooperativeStatusEnum.未合作:
        return <Tag>未合作</Tag>;
      case CooperativeStatusEnum.已合作:
        return <Tag color="success">已合作</Tag>;
      default:
        return <Tag color="warning">待授权</Tag>;
    }
  }, [cooperationStatus]);

  return tag;
};
