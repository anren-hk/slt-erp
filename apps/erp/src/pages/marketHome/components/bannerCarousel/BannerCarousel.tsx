import { Carousel, Image, Spin } from '@slt/base-ui';
import { useSltRequest } from '@slt/biz-ui';
import { BannerType, bmsHomepageBanners, type BannerVO } from '@slt/services';
import { useMemo, useRef } from 'react';
import { useStyles } from './BannerCarousel.styles';
import { routerMap } from '@/router/routerMap';
import { useHover } from 'ahooks';

export const BannerCarousel = (props: { type: BannerType }) => {
  const { type } = props;
  const { styles } = useStyles();
  const carouselWrapRef = useRef<HTMLDivElement | null>(null);
  const { data = [], loading } = useSltRequest(bmsHomepageBanners({ type }));

  const isCarouselHover = useHover(carouselWrapRef);

  const banners = useMemo(() => {
    if (!loading) {
      return data.length
        ? data
        : [
            {
              pcImg:
                'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_3750_1596_bc8c22d14a89-4e35-a173-bf703585586c.png',
            },
          ];
    } else {
      return [];
    }
  }, [data, loading]);

  const imgSize = useMemo(() => {
    if (type === BannerType.CarouselBanner) {
      return { width: 700, height: 303 };
    } else if (type === BannerType.ActivityBanner) {
      return { width: 278, height: 175 };
    }
    return {};
  }, [type]);

  const handleImageClick = (banner: BannerVO) => {
    // 跳转类型 1:无 2:系统页面 3:平台专区 4:平台活动 5:商品详情 6:分销商城 7:商品分类 8:平台公告 9:自定义
    // 4 8 9暂时没有
    switch (banner.hookType) {
      case 1:
        break;
      case 2: // 系统页面，目前仅有首页
        window.open(routerMap.index.route, '_blank');
        break;
      case 3:
        window.open(
          `${routerMap.contentZone.route}?id=${banner.hookContent}`,
          '_blank',
        );
        break;
      case 5:
        window.open(
          `${routerMap.goodsDetail.route}?id=${banner.hookContent}`,
          '_blank',
        );
        break;
      case 6:
        window.open(
          `${routerMap.supplierDistributionMall.route}?id=${banner.hookContent}`,
          '_blank',
        );
        break;
      case 7:
        window.open(
          `${routerMap.marketSearch.route}?categoryIdList=${banner.hookContent}`,
          '_blank',
        );
        break;
      case 9:
        window.open(banner.hookContent, '_blank');
        break;
      default:
        break;
    }
  };

  return (
    <Spin spinning={loading} wrapperClassName={styles.container}>
      <div ref={carouselWrapRef}>
        <Carousel
          dots={banners.length > 1}
          arrows={banners.length > 1 && isCarouselHover ? true : false}
          autoplaySpeed={5000}
          autoplay
        >
          {banners.map((banner) => (
            <div style={{ borderRadius: 8 }} key={banner.pcImg}>
              <Image
                onClick={() => handleImageClick(banner)}
                className="object-contain"
                preview={false}
                style={{
                  borderRadius: 8,
                  cursor: banner.hookType !== 1 ? 'pointer' : 'default',
                }}
                width={imgSize?.width}
                height={imgSize?.height}
                src={banner.pcImg}
              />
            </div>
          ))}
        </Carousel>
      </div>
    </Spin>
  );
};
