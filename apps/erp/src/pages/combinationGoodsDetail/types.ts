import type { TreeDataNode, UploadFile } from '@slt/base-ui';
import type {
  BasicTagType,
  DistributionPriceExtension,
  BasicGoodsPageSkuDTO,
} from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import type { PriceType } from './components/keyInfo/PriceInput';

export enum PriceTypeEnum {
  UNIT_PRICE = 'price', // 定价
  REFERENCE_COST = 'referenceCost', // 固定成本价
  STANDARD_PRICE = 'standardPrice', // 标准售价
  BASIC_DISTRIBUTION_PRICE = 'basicDistributionPrice', // 基础分销价
  PURCHASE_PRICE = 'purchasePrice', // 分销价
}
// 基础类型定义
export type DistributionType = '0' | '1' | '2';
export type PageType = 'add' | 'edit' | 'view';

// 供应商信息类型
export interface SupplierInfo {
  label: string;
  value: string;
  key?: string;
}

// 分类信息类型
export interface CategoryInfo {
  label: string;
  value: string | number;
  key?: string | number;
}

// 标签信息类型
export interface TagInfo {
  id: string | number;
  name: string;
  tagType: BasicTagType;
  productTagName?: string;
  productTagId?: string;
  label?: string;
  value?: string;
}

// 价格输入相关类型
export interface PriceInfo {
  priceType: PriceType;
  price?: number;
  value: number;
}

// 分销价格信息类型
export interface DistributionPriceInfo {
  id?: string | number;
  l1?: number; // L1级别价格
  l2?: number; // L2级别价格
  l3?: number; // L3级别价格
  l4?: number; // L4级别价格
  l5?: number; // L5级别价格
  [key: string]: any;
}

// 组合商品基本信息表单类型
export interface CombinationGoodsFormData {
  // 基本信息
  bookCategory?: CategoryInfo; // 选品市场分类
  categoryName?: string; // 组合名称
  category?: CategoryInfo; // 商家自建分类
  goodsNo: string; // 组合编码
  goodsName: string; // 组合名称
  barcode?: string; // 组合条码
  printType?: number; // 组合打印方式
  orderDisplayType?: number; // 订单展示方式
  supplierList?: SupplierInfo[]; // 供应商列表
  price?: PriceInfo; // 定价
  referenceCost?: PriceInfo; // 固定成本价
  tagInfoList?: TagInfo[]; // 组合标签
  stockSync?: boolean; // 库存同步

  // 商品图片
  mainPicUrlList?: UploadFile[]; // 主图列表
  goodsImageList?: UploadFile[]; // 商品图片列表

  detailPicInfoList?: UploadFile[];

  // 价格信息
  priceInfo?: DistributionPriceInfo[]; // 分销价格信息

  // 组合明细相关
  goodsCombinationList?: CombinationDetailItem[]; // 组合明细列表
  goodsCombinationDetailList?: CombinationDetailItem[]; // 组合明细列表

  // 其他字段
  id?: string | number; // 商品ID
  categoryCode?: string; // 分类编码
  distributionType?: string; // 分销类型
  type?: number; // 商品类型
  draft?: number; // 草稿状态
  goodsCombinationExtensionPriceList?: DistributionPriceExtension[]; // 分销价格扩展列表
  remark?: string; // 备注
  status?: number; // 状态
  createTime?: string; // 创建时间
  updateTime?: string; // 更新时间
  resource?: {
    id: string;
    name: string;
  };
  babyLink?: string;
  priceType?: PriceTypeEnum; // 价格类型
  customFieldValueRequestMap?: CommonRecord;
  standardPrice?: PriceInfo & { type?: string };
  weight?: PriceInfo & { type?: string };
  basicDistributionPrice?: string;
  pricingPrice?: string;
  pricingPriceSource?: string | number;
  referenceCostSource?: string | number;
  weightSource?: string | number;
  standardPriceSource?: string | number;
  bookCategoryId?: string | number;
  bookCategoryName?: string | number;
  unitPriceType?: string | number;
  resourceId?: string | number;
  resourceName?: string | number;
  customFieldValueList?: string | number;
  minimumPrice?: string | number;
  skuSupplierInfoList: Array<{
    supplierId: string;
    supplierName: string;
    preset: boolean;
    goodsSkuId: string;
    goodsSpuId: string;
  }>;
}

// 组合明细项类型
export interface CombinationDetailItem {
  id?: string | number;
  goodsId: string | number; // 商品ID
  goodsName: string; // 商品名称
  goodsNo: string; // 商品编码
  skuId: string | number; // SKU ID
  skuName?: string; // SKU名称
  quantity: number; // 数量
  price?: number; // 单价
  totalPrice?: number; // 总价
  supplierInfo?: SupplierInfo; // 供应商信息
  supplierId?: string | number; // 供应商ID
  supplierName?: string; // 供应商名称
  apportionmentRatio?: number; // 分摊比例
  gift?: boolean | number; // 是否赠品
  orderDesc?: number; // 排序
  distributionType?: string; // 分销类型
  tempId?: string | number; // 临时ID
  sourceSpuId?: string | number; // 源SPU ID
  sourceSkuId?: string | number; // 源SKU ID
  goodsNum?: number; // 商品数量
  unitPrice?: number; // 单价
  amount?: number; // 金额
  weight?: string;
  referenceCost?: string;
  standardPrice?: string;
  lowestPrice?: string;
  basicDistributionPrice?: string;

  purchasePrice?: string; // 采购价
  goodsSkuNo?: string; // SKU编码
  resource?: any;
  pricingPrice?: string | number;
  minimumPrice?: string | number;
  realStockNum?: number;
  [key: string]: any; // 其他可能的字段
}

// KeyInfo 组件 Props 类型
export interface KeyInfoProps {
  isViewMode: boolean;
  isEditMode: boolean;
  distributionType: string;
  isDistributionType?: boolean;
  handleFormValuesChange?: (
    change: Partial<CombinationGoodsFormData>,
  ) => Promise<void>;
}

// CombinationGoodsDetail 组件 Props 类型
export interface CombinationGoodsDetailProps {
  distributionType: string;
  type: PageType;
}

// PriceInfo 组件 Props 类型
export interface PriceInfoProps {
  isViewMode: boolean;
  distributionType: string;
  editableTableRef: React.RefObject<any>;

  handleFormValuesChange: (
    change: Partial<CombinationGoodsFormData>,
  ) => Promise<void>;
}

// CombinationDetail 组件 Props 类型
export interface CombinationDetailProps {
  isViewMode: boolean;
  editableTableRef: React.RefObject<any>;
  distributionType: string;
}

// ImgInfo 组件 Props 类型
export interface ImgInfoProps {
  isViewMode: boolean;
  type: PageType;
}

// Add 组件 Props 类型（如果需要扩展）
export interface AddCombinationGoodsProps {
  distributionType?: DistributionType;
}

// 表单验证相关类型
export interface FormValidationRule {
  required?: boolean;
  message?: string;
  validateTrigger?: string[];
  validator?: (rule: any, value: any) => Promise<void>;
}

// API 响应相关类型
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}

// 商品分类树节点类型（扩展 TreeDataNode）
export interface GoodsCategoryTreeNode extends TreeDataNode {
  key: string | number;
  title: string;
  value?: string | number;
  children?: GoodsCategoryTreeNode[];
  disabled?: boolean;
  selectable?: boolean;
}

// 枚举类型定义
export enum CombinationPrintTypeEnum {
  按组合品打印 = 1,
  按明细打印 = 2,
}

export enum OrderDisplayMethodEnum {
  按组合 = 1,
  按组合明细 = 2,
}

// 权限相关类型
export interface AuthCheckMap {
  combinationGoods: {
    editGoodsInfoCode: boolean;
    [key: string]: boolean;
  };
  [key: string]: any;
}

// 上传文件相关类型扩展
export interface CombinationGoodsUploadFile extends UploadFile {
  status?: 'uploading' | 'done' | 'error' | 'removed';
  response?: any;
  url?: string;
  thumbUrl?: string;
}

// 表单配置相关类型
export interface CombinationFormItemConfig {
  key: string;
  type?: string;
  formItemProps: {
    label: string;
    name: string;
    rules?: FormValidationRule[];
    initialValue?: any;
    tooltip?: React.ReactNode;
    hidden?: boolean;
    valuePropName?: string;
  };
  fieldProps?: {
    placeholder?: string;
    disabled?: boolean;
    maxLength?: number;
    showCount?: boolean;
    allowClear?: boolean;
    options?: Array<{ label: string; value: any }>;
    mode?: 'multiple' | 'tags';
    maxTagCount?: number | 'responsive';
    labelInValue?: boolean;
    params?: Record<string, any>;
    [key: string]: any;
  };
  renderFormItem?: () => React.ReactNode;
}

// 保存数据时的处理类型
export interface SaveFormData
  extends Omit<
    CombinationGoodsFormData,
    | 'category'
    | 'tagInfoList'
    | 'priceInfo'
    | 'goodsCombinationList'
    | 'mainPicUrlList'
  > {
  categoryCode?: string;
  tagInfoList?: Array<{ id: string | number; name: string }>;
  mainPicUrlList?: Array<{ url: string; order: number }>;
  goodsCombinationList?: Array<
    CombinationDetailItem & {
      gift: number;
      orderDesc: number;
      distributionType: string;
    }
  >;
  goodsCombinationExtensionPriceList?: DistributionPriceExtension[];
}

// Hook 相关类型
export interface UseEchoDataOptions {
  form: any; // Form instance
}

export interface UseEchoDataReturn {
  echoData: CombinationGoodsFormData;
  loading: boolean;
}

// 锚点相关类型
export interface AnchorItem {
  key: string;
  href: string;
  title: string;
}

// 常量相关类型
export interface EnumOption {
  label: string;
  value: number | string;
}

// 表单验证相关
export interface FormValidationError {
  field: string;
  message: string;
}

// 资源相关类型
export interface ResourceInfo {
  id: string;
  name: string;
}

// 图片相关类型
export interface ImageInfo {
  url: string;
  order?: number;
}

// 素材包相关类型
export interface MaterialPackage {
  resourceId: string;
  resourceName: string;
  cover?: boolean;
  mainPicList: ImageInfo[];
  detailPicList: ImageInfo[];
}

export interface CombinationGoodsDTO extends BasicGoodsPageSkuDTO {
  id: string;
  goodsNo?: string;
  amount: number;
  goodsNum: number;
  gift?: boolean;
  sourceSpuId?: string;
  sourceSkuId?: string;
  tempId: string;
  unitPrice?: string;
  apportionmentRatio?: string;
  customFieldValueList?: CommonRecord[];
  /** 供应商信息 */
  skuSupplierInfoList?: any[];
  /** 固定成本价 */
  referenceCost?: string;
}
