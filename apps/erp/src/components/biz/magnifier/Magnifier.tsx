import {
  Flex,
  GoodsImage,
  LeftOutlined,
  RightOutlined,
  VideoPlayer,
} from '@slt/base-ui';
import { defaultGoodsImgUrl } from '@slt/utils';
import React, {
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useStyles } from './styles';
import { useGoodsMainInfoProvider } from '@/pages/goodsDetail/components/goodsMainInfo/GoodsMainInfoProvider';

export interface AllImgParams {
  url?: string;
  video?: string;
}

interface IProps {
  allImg: AllImgParams[];
}

/** 平铺图片展示超过 6 张可以左右滑动 */
const tileImageLength = 6;

export const Magnifier = forwardRef((props: IProps, ref) => {
  const { allImg = [] } = props;
  const [currentIndex, setCurrentIndex] = useState<number | null>(0);
  const [thumbnailView, setThumbnailView] = useState('');
  const [overIndex, setOverIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [videoSrc, setVideoSrc] = useState('');
  const displayImage = thumbnailView || defaultGoodsImgUrl;

  const { styles } = useStyles();

  const goodsMainInfoContext = useGoodsMainInfoProvider();
  const id = 'bookBigImgBox';

  useImperativeHandle(ref, () => ({
    setThumbnailView: (imgSrc: string) => {
      setThumbnailView(imgSrc);
    },
    setMagnifierCurrentIndex: (index: number | null) => {
      setCurrentIndex(index);
    },
  }));

  /**
   * 这里可能存在创建商品的时候，没有传主图的情况，
   * 这种情况下，传入进来的 allImg = [{url: ''}]
   * 还有可能是创建商品的时候只传了视频，但是 主题返回的是 ""
   * 这种情况下返回的是 allImg = [{url: ''}, {cover: [url], video: [url]}]
   */
  const imageList = useMemo(
    () => (allImg.length > 1 ? allImg.filter((e) => e.url) : allImg),
    [allImg],
  );

  useEffect(() => {
    if (imageList[0]?.video) {
      setVideoSrc(imageList[0].video);
      setShowVideo(true);
    } else {
      setThumbnailView(imageList[0]?.url ?? '');
    }
  }, [imageList]);

  const box = document.getElementById(id) as HTMLElement;
  const small = box && (box.children[0] as HTMLElement);
  const mask = small && (small.children[1] as HTMLElement);
  const big = box && (box.children[1] as HTMLElement);
  const bigImg = big && (big.children[0] as HTMLElement);

  const handleImgBoxMouseMove = () => {
    if (mask && big) {
      mask.style.display = 'block'; //让遮挡层显示
      big.style.display = 'block'; //让显示大图的div显示
    }
  };

  const handleImgBoxMouseLeave = () => {
    if (mask && big) {
      mask.style.display = 'none'; //让遮挡层显示
      big.style.display = 'none'; //让显示大图的div显示
    }
  };

  const handleSmallImgMouseMove = (e: React.MouseEvent) => {
    if (mask && big && small && bigImg) {
      // 获取容器相对可视区域位置
      const smallBoxX = small.getBoundingClientRect().left;
      const smallBoxY = small.getBoundingClientRect().top;
      //获取鼠标此时可视区域的横纵坐标
      let x = e.clientX - smallBoxX;
      let y = e.clientY - smallBoxY;

      //设置鼠标居中
      x = x - mask.offsetWidth / 2;
      y = y - mask.offsetHeight / 2;

      //设置边界值
      x = x < 0 ? 0 : x;
      y = y < 0 ? 0 : y;

      //设置横纵坐标的最大值
      x =
        x > small.offsetWidth - mask.offsetWidth
          ? small.offsetWidth - mask.offsetWidth
          : x;
      y =
        y > small.offsetHeight - mask.offsetHeight
          ? small.offsetHeight - mask.offsetHeight
          : y;

      //赋值给遮挡层
      mask.style.left = x + 'px';
      mask.style.top = y + 'px';

      //大图的最大的移动距离
      const maxX = small.clientWidth - mask.clientWidth;
      //竖直方向的最大值
      const maxY = small.clientHeight - mask.clientHeight;

      //求大图的移动距离
      const bigImgX = (x / maxX) * (bigImg.clientWidth - big.clientWidth);
      const bigImgY = (y / maxY) * (bigImg.clientHeight - big.clientHeight);

      bigImg.style.marginLeft = -bigImgX + 'px';
      bigImg.style.marginTop = -bigImgY + 'px';
    }
  };

  const chooseThumbnail = (index: number, values: AllImgParams) => {
    const { url = '', video = '' } = values;
    goodsMainInfoContext?.setSkuListCurrentIndex?.(null);
    setCurrentIndex(index);
    setThumbnailView(url);
    setShowVideo(!!video);
    video && setVideoSrc(video);
  };

  const prevThumbnail = () => {
    const thumbnail = document.getElementById('thumbnailList');
    if (overIndex === 0) {
      return;
    }
    if (thumbnail) {
      const index = overIndex - 1;
      setOverIndex(index);
      thumbnail.style.left = '-' + index * 76 + 'px';
    }
  };

  const nextThumbnail = () => {
    const thumbnail = document.getElementById('thumbnailList');
    const thumbnailListLength = imageList.length;
    if (overIndex >= thumbnailListLength - tileImageLength) {
      return;
    }
    if (thumbnail) {
      const index = overIndex + 1;
      setOverIndex(index);
      thumbnail.style.left = '-' + index * 76 + 'px';
    }
  };

  return (
    <div>
      {showVideo ? (
        <div>
          <VideoPlayer videoSrc={videoSrc} />
        </div>
      ) : (
        <div
          className={styles.bookBigImg}
          id={id}
          onMouseMove={handleImgBoxMouseMove}
          onMouseLeave={handleImgBoxMouseLeave}
        >
          <div
            className={styles.bookBigImgSmall}
            onMouseMove={handleSmallImgMouseMove}
          >
            <img src={displayImage} className={styles.image_common_styles} />
            <div className={styles.mask} />
          </div>
          <div className={styles.bookBigImgBig}>
            <img src={displayImage} className={styles.image_common_styles} />
          </div>
        </div>
      )}

      <div className={styles.appearanceMiddle}>
        {/* 所有图片长度大于可视图最大长度，并且当前可视区域所展示的图片不是第一张 */}

        <Flex
          align="center"
          className={styles.changeThumbnail}
          style={{
            visibility:
              imageList.length > tileImageLength && overIndex !== 0
                ? 'visible'
                : 'hidden',
          }}
          onClick={prevThumbnail}
        >
          <LeftOutlined className="text-sm text-description" />
        </Flex>

        <div className={styles.thumbnailWrap}>
          <div className={`${styles.thumbnailList} gap-sm`} id="thumbnailList">
            {imageList.length > 0
              ? imageList.map((item: AllImgParams, index: number) => {
                  return (
                    <GoodsImage
                      preview={false}
                      className={
                        currentIndex === index
                          ? 'border border-solid !border-blue-6'
                          : ''
                      }
                      onMouseEnter={() => chooseThumbnail(index, item || {})}
                      src={item.url || defaultGoodsImgUrl}
                      key={index}
                    />
                  );
                })
              : null}
          </div>
        </div>
        {/* 所有图片长度大于可视图最大长度，并且当前可视区域所展示的图片不是最后一张 */}

        <Flex
          align="center"
          className={styles.changeThumbnail}
          style={{
            visibility:
              imageList.length > tileImageLength &&
              overIndex !== imageList.length - tileImageLength
                ? 'visible'
                : 'hidden',
          }}
          onClick={nextThumbnail}
        >
          <RightOutlined className="text-sm text-description" />
        </Flex>
      </div>
    </div>
  );
});
