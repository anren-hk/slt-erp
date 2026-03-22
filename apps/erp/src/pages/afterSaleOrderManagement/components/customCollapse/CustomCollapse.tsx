import { useCallback, useState } from 'react';
import { DownOutlined, Flex, UpOutlined } from '@slt/base-ui';
import { clsx } from 'clsx';

type CustomCollapseProps = {
  title: string | React.ReactNode;
  children: React.ReactNode;
  /**默认展开状态
   * @default true
   */
  defaultExpand?: boolean;
  className?: string;
  wrapClassName?: string;
  contentClassName?: string;
};

export const CustomCollapse = (props: CustomCollapseProps) => {
  const {
    title,
    children,
    defaultExpand = true,
    className,
    wrapClassName,
    contentClassName,
  } = props;
  const [visible, setVisible] = useState(defaultExpand);

  const onExpand = useCallback(() => {
    setVisible(!visible);
  }, [visible]);

  return (
    <Flex className={clsx('mb-xs text-sm', className)} vertical>
      <Flex justify="space-between">
        {title}
        <span onClick={onExpand} className="cursor-pointer">
          {visible ? (
            <DownOutlined title="收起" />
          ) : (
            <UpOutlined title="展开" />
          )}
        </span>
      </Flex>
      <Flex
        className={clsx(
          'bg-layout',
          !visible ? 'h-0 overflow-hidden' : 'mt-xs h-auto',
          wrapClassName,
        )}
      >
        <Flex className={clsx('w-full px-xs pt-xs', contentClassName)} vertical>
          {children}
        </Flex>
      </Flex>
    </Flex>
  );
};
