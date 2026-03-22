import { useCallback, useState } from 'react';
import { DownOutlined, Flex, UpOutlined } from '@slt/base-ui';
import { clsx } from 'clsx';

type CustomCollapseProps = {
  title?: string;
  children: React.ReactNode;
};

export const CustomCollapse = (props: CustomCollapseProps) => {
  const { title, children } = props;
  const [visible, setVisible] = useState(true);

  const onExpand = useCallback(() => {
    setVisible(!visible);
  }, [visible]);

  return (
    <Flex className="mb-xs text-sm" vertical>
      <Flex justify="space-between">
        {title}
        <span onClick={onExpand} className="mr-sm cursor-pointer">
          {visible ? (
            <DownOutlined title="收起" />
          ) : (
            <UpOutlined title="展开" />
          )}
        </span>
      </Flex>
      <Flex className={clsx(!visible ? 'h-0 overflow-hidden' : 'mt-xs h-auto')}>
        {children}
      </Flex>
    </Flex>
  );
};
