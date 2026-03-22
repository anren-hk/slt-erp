import { Flex, Tabs, type TabsProps } from '@slt/base-ui';
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { WarehouseTabChildren } from './WarehouseTabChildren';

interface Props {
  items: TabsProps['items'];
}

export const WarehouseDataTabs = ({ items }: Props) => {
  const [activeKey, setActiveKey] = useState(items?.[0].key);

  return (
    <Flex vertical className="h-full w-full">
      <Flex
        flex="none"
        className="border-b border-solid border-fill-secondary pl-sm pt-xs"
      >
        {items?.map((item) => (
          <Flex
            key={item.key}
            onClick={() => setActiveKey(item.key)}
            className={twMerge(
              'mr-[2px] cursor-pointer rounded-t border border-b-0 border-solid border-fill-secondary bg-fill-quaternary px-base py-xxs text-base text-[#8c8c8c]',
              activeKey === item.key && 'bg-white font-strong text-blue',
            )}
          >
            {item.label}
          </Flex>
        ))}
      </Flex>
      <Flex flex={1} className="bg-white pl-sm">
        {items?.map((item) => (
          <WarehouseTabChildren
            key={item.key}
            isActive={activeKey === item.key}
          >
            {item.children}
          </WarehouseTabChildren>
        ))}
      </Flex>
    </Flex>
  );
};
