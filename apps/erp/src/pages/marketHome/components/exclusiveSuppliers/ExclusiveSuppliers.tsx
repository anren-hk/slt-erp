import { Flex, Spin, Typography } from '@slt/base-ui';
import { SupplierCard } from './SupplierCard';
import { MoreLink } from '../moreLink/MoreLink';
import { useContentZoneData } from '../../hooks/useContentZoneData';
import { HomepageContentZoneId } from '@slt/services';
import { createStyles } from 'antd-style';

export const ExclusiveSuppliers = () => {
  const { data: { mallList = [], contentZone } = {}, isLoading } =
    useContentZoneData(HomepageContentZoneId.ExclusiveSuppliers);
  const { styles } = useStyles();

  const handleMoreClick = () => {
    if (!contentZone) {
      return;
    }

    window.open(`/contentZone?id=${contentZone.id}`);
  };

  return (
    <Spin
      wrapperClassName={styles.exclusive_suppliers_spin}
      spinning={isLoading}
    >
      <Flex vertical className="px-base py-xs">
        <Flex justify="space-between" align="center" className="mb-xxs">
          <Typography.Title level={5} className="!mb-0">
            {contentZone?.name ?? '独家供应商'}
          </Typography.Title>
          <MoreLink onClick={handleMoreClick} />
        </Flex>
        {mallList.length ? (
          <Flex gap={12}>
            {mallList.slice(0, 3).map((mall) => (
              <SupplierCard key={mall.distributionMallId} data={mall} />
            ))}
          </Flex>
        ) : (
          <Flex align="center" justify="center" className="flex-1">
            <span className="text-sm text-description">暂无数据</span>
          </Flex>
        )}
      </Flex>
    </Spin>
  );
};

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    exclusive_suppliers_spin: css`
      width: 100%;
      height: 100%;

      .${prefixCls}-spin-container {
        height: 100%;

        & > .ant-flex {
          height: 100%;
        }
      }
    `,
  };
});
