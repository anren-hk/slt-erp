import { useCallback, useState } from 'react';
import { type LogisticsDetailProps } from './useLogisticsDetail';
import { Flex, Drawer, TypographyV2 } from '@slt/base-ui';
import { LogisticsDetailContent } from './LogisticsDetailContent';

/**物流信息 */
export const LogisticsDetailDrawer = (props: LogisticsDetailProps) => {
  const { logisticsNo } = props;
  const [visible, setVisible] = useState(false);

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const onCancel = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <Flex
      onClick={(e: React.MouseEvent<HTMLAnchorElement>) => e.stopPropagation()}
      className="w-full"
    >
      {logisticsNo ? (
        <TypographyV2.Link copyable onClick={showModal} title={logisticsNo}>
          {logisticsNo}
        </TypographyV2.Link>
      ) : (
        '-'
      )}
      <Drawer
        title="物流信息"
        width={800}
        destroyOnClose
        footer={false}
        open={visible}
        onClose={onCancel}
      >
        <LogisticsDetailContent {...props} />
      </Drawer>
    </Flex>
  );
};
