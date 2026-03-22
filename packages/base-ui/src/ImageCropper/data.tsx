import {
  RotateLeftOutlined,
  RotateRightOutlined,
  PictureOutlined,
  GatewayOutlined,
  RedoOutlined,
  FormatPainterOutlined,
} from '@ant-design/icons';
import { IconFont } from '../iconFont/IconFont';
import { correctNumPrecision } from '@slt/base-utils';

export const defaultAspectRatio = { key: '1:1', value: 1 };
export const defaultCropStyle = { width: '100%', height: '100%' };
export const defaultCropSize = { width: 0, height: 0 };
export const minRatio = 0.1;
export const maxRatio = 3;
export const step = 0.1;

/**最小文件大小 */
export const minSize = 0.1;
/**最大文件大小 */
export const maxSize = 20;
/**最小宽高 */
export const minWH = 1;
/**最大宽高 */
export const maxWH = 9999;
/**最小文件质量 */
export const minQuality = 0.1;
/**最大文件质量 */
export const maxQuality = 1;

/** 裁剪工具操作类型 */
export enum CropperPanelType {
  /**裁切 */
  Cut = '1',
  /**旋转 & 翻转 */
  Rotate = '2',
  /**尺寸调整 */
  Size = '3',
  /**格式 & 大小 */
  Format = '4',
}

export const panelHeader = {
  [CropperPanelType.Cut]: (
    <div className="flex items-center">
      <IconFont type="icon-Screenshot" className="mr-sm text-[22px]" />
      裁切
    </div>
  ),
  [CropperPanelType.Rotate]: (
    <div className="flex items-center">
      <RedoOutlined className="mr-sm text-[20px]" />
      旋转 & 翻转
    </div>
  ),
  [CropperPanelType.Size]: (
    <div className="flex items-center">
      <GatewayOutlined className="mr-sm text-[20px]" />
      尺寸调整
    </div>
  ),
  [CropperPanelType.Format]: (
    <div className="flex items-center">
      <FormatPainterOutlined className="mr-sm text-[20px]" />
      格式 & 大小
    </div>
  ),
};

export const cutList = [
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-Screenshot" className="text-[22px]" />
        <div>自由裁剪</div>
      </div>
    ),
    value: 'free',
    key: 'free',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-1x1" className="text-[20px]" />
        <div>1 × 1</div>
      </div>
    ),
    value: 1,
    key: '1:1',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-2x3" className="text-[20px]" />
        <div>2 × 3</div>
      </div>
    ),
    value: correctNumPrecision(2 / 3),
    key: '2:3',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-3x2" className="text-[20px]" />
        <div>3 × 2</div>
      </div>
    ),
    value: correctNumPrecision(3 / 2),
    key: '3:2',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-3x4" className="text-[20px]" />
        <div>3 × 4</div>
      </div>
    ),
    value: correctNumPrecision(3 / 4),
    key: '3:4',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-4x3" className="text-[20px]" />
        <div>4 × 3</div>
      </div>
    ),
    value: correctNumPrecision(4 / 3),
    key: '4:3',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-9x16" className="text-[20px]" />
        <div>9 × 16</div>
      </div>
    ),
    value: correctNumPrecision(9 / 16),
    key: '9:16',
  },
  {
    label: (
      <div className="text-center">
        <IconFont type="icon-a-16x9" className="text-[20px]" />
        <div>16 × 9</div>
      </div>
    ),
    value: correctNumPrecision(16 / 9),
    key: '16:9',
  },
  {
    label: (
      <div className="text-center">
        <PictureOutlined className="text-[20px]" />
        <div>原图比例</div>
      </div>
    ),
    value: 'originRatio',
    key: 'originRatio',
  },
];

export const rotateReverse = [
  {
    label: <RotateLeftOutlined className="text-[20px]" />,
    value: -90,
    type: 'rotate',
    tips: '向左旋转90°',
  },
  {
    label: <RotateRightOutlined className="text-[20px]" />,
    value: 90,
    type: 'rotate',
    tips: '向右旋转90°',
  },
  {
    label: <IconFont type="icon-VerticalFlip" className="text-[20px]" />,
    value: 'horizontal',
    type: 'scale',
    tips: '水平翻转',
  },
  {
    label: <IconFont type="icon-HorizontalFlip" className="text-[20px]" />,
    value: 'vertical',
    type: 'scale',
    tips: '垂直翻转',
  },
];

export const recommendSize = [
  {
    label: (
      <>
        <div>有赞</div>
        <div>800×800</div>
      </>
    ),
    value: '800×800',
    extra: { width: 800, height: 800 },
  },
  {
    label: (
      <>
        <div>抖店</div>
        <div>600×600</div>
      </>
    ),
    value: '600×600',
    extra: { width: 600, height: 600 },
  },
  {
    label: (
      <>
        <div>拼多多</div>
        <div>480×480</div>
      </>
    ),
    value: '480×480',
    extra: { width: 480, height: 480 },
  },
  {
    label: (
      <>
        <div>快手</div>
        <div>600×600</div>
      </>
    ),
    value: '600×600',
    extra: { width: 600, height: 600 },
  },
  {
    label: (
      <>
        <div>京东</div>
        <div>480×480</div>
      </>
    ),
    value: '480×480',
    extra: { width: 480, height: 480 },
  },
  {
    label: (
      <>
        <div>淘宝</div>
        <div>700×700</div>
      </>
    ),
    value: '700×700',
    extra: { width: 700, height: 700 },
  },
  {
    label: (
      <>
        <div>天猫</div>
        <div>800×800</div>
      </>
    ),
    value: '800×800',
    extra: { width: 800, height: 800 },
  },
  {
    label: (
      <>
        <div>视频号小店</div>
        <div>600×600</div>
      </>
    ),
    value: '600×600',
    extra: { width: 600, height: 600 },
  },
  {
    label: (
      <>
        <div>小红书</div>
        <div>800×800</div>
      </>
    ),
    value: '800×800',
    extra: { width: 800, height: 800 },
  },
  {
    label: (
      <>
        <div>孔夫子</div>
        <div>600×600</div>
      </>
    ),
    value: '600×600',
    extra: { width: 600, height: 600 },
  },
];

export const scalerRatioList = [
  { label: '300%', value: 3 },
  { label: '200%', value: 2 },
  { label: '150%', value: 1.5 },
  { label: '125%', value: 1.25 },
  { label: '100%', value: 1 },
  { label: '75%', value: 0.75 },
  { label: '50%', value: 0.5 },
];

export enum PictureFormat {
  'JPEG' = 'image/jpeg',
  'PNG' = 'image/png',
  'JPG' = 'image/jpg',
  'BMP' = 'image/bmp',
  'WEBP' = 'image/webp',
  'GIF' = 'image/gif',
}

/**支持设置图片质量的类型-jpeg、webp */
export const allowQualityTypes = [PictureFormat.JPEG, PictureFormat.WEBP];

export const outputTypeOptions = [
  { label: 'jpeg', value: PictureFormat.JPEG },
  { label: 'png', value: PictureFormat.PNG },
  { label: 'bmp', value: PictureFormat.BMP },
  { label: 'webp', value: PictureFormat.WEBP },
];
