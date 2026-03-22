import { ConfigProvider, Empty, FullSpin, marketTheme } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  bmsContentZoneBossGetById,
  MarketContentTargetType,
} from '@slt/services';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GoodsContentZone } from './goods/GoodsContentZone';
import { SupplierContentZone } from './supplier/SupplierContentZone';
import { useTitle } from 'ahooks';

/**
 * @description 专区页面
 * @author anye
 * @date 2024-12-19
 */
const ContentZoneScreen = () => {
  const [searchParams] = useSearchParams();
  const contentZoneId = searchParams.get('id');

  const { data: contentZoneInfo, isLoading } = useQuery(
    bmsContentZoneBossGetById(String(contentZoneId)),
    {
      queryOptions: { enabled: !!contentZoneId },
    },
  );

  useTitle(`${contentZoneInfo?.name.concat(' - ') || ''}书链通选品市场`);

  const contentZonePage = useMemo(() => {
    if (!contentZoneId) {
      return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    }

    const { targetType } = contentZoneInfo ?? {};

    switch (targetType) {
      case MarketContentTargetType['供应商']: {
        return (
          <SupplierContentZone
            contentZoneId={contentZoneId}
            contentZoneInfo={contentZoneInfo}
          />
        );
      }
      case MarketContentTargetType['平台商品']: {
        return (
          <GoodsContentZone
            contentZoneId={contentZoneId}
            contentZoneInfo={contentZoneInfo}
          />
        );
      }
      default: {
        return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
      }
    }
  }, [contentZoneId, contentZoneInfo]);

  return (
    <ConfigProvider theme={marketTheme}>
      <div className="h-full w-full">
        {contentZonePage}
        <FullSpin spinning={isLoading} />
      </div>
    </ConfigProvider>
  );
};

export default ContentZoneScreen;
