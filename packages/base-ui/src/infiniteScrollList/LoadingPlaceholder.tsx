import { Spin } from 'antd';
import { memo } from 'react';

type Props = {
  hasMore: boolean;
};

/**
 * @description 加载更多
 * @author anye
 * @date 2024-12-03
 */
export const LoadingPlaceholder = memo((props: Props) => {
  const { hasMore } = props;

  return (
    <div className="flex h-[54px] items-center justify-center">
      {hasMore ? (
        <Spin spinning>
          <div className="h-8 w-8" />
        </Spin>
      ) : null}
    </div>
  );
});
