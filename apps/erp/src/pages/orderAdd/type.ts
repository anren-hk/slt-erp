import type { IOption } from '@slt/base-ui';
import type {
  CreateBusinessType,
  DeliveryType,
  GoodsCombineType,
} from '@slt/utils';
import type {
  SaleOrderFinanceRequest,
  SaleOrderDetailRequest,
} from '@slt/services';
// Add Omit import if not globally available

interface ReceiveAddressRequest {
  deliveryAddress: Array<{
    label: string | undefined;
    value: string | undefined | number;
  }>;
  // 省市区县信息
  province?: string;
  city?: string;
  area?: string;
  town?: string;
  lastAddressId?: string;
  [key: string]: any;
}

export interface SaleOrderAddFormFinanceRequest {
  wholeDiscountAmount?: number; // 整单优惠
  postAmount?: number; // 运费收入
  totalReceiveAmount?: number; // 本单应收
  finalDiscountAmount?: number; // 最终优惠金额
  receiveAmount?: number; // 应收金额
  /**应收未付（本次欠款）：应收合计 - 收款金额 - 预收款 */
  usePreReceiveAmount?: number;
  /** 应收未付（本次欠款）：应收合计 - 收款金额 - 预收款 */
  debtAmount?: number;
  /** 根据用户运费模板算出的运费 */
  userPostAmount?: number;
  /***采购应付：应付未付（本次欠款）+ 运费成本 */
  purchasePayAmount?: number;
  /***采购实付 */
  purchaseRealPayAmount?: number;
  /**使用预付款金额 */
  usePrePayAmount?: number;
  /**剩余应付：采购应付-采购实付-使用预付款金额*/
  leftPayAmount?: number;
  receiveAccountId?: IOption; // 收款账户
}

export interface SalesOrderAddFormProps {
  extOriginalId?: string;
  createBusinessType: CreateBusinessType; // 业务类型
  shopId?: IOption; // 店铺
  warehouseId?: IOption; // 仓库
  logisticsId?: IOption; // 物流公司
  deliveryMethod?: DeliveryType; // 配送方式
  remark?: string; // 备注
  buyerWords?: string; // 买家留言
  salesManId?: string; // 销售员
  sellerWords?: string; // 卖家留言
  supplierId?: IOption; // 供应商
  distributorId?: IOption; // 分销商
  saleOrderDetailRequests?: SaleOrderDetailRequest[]; // 商品明细
  receiveAddressRequest?: ReceiveAddressRequest; // 收货地址信息
  saleOrderFinanceRequest: SaleOrderFinanceRequest; // 财务信息
}

export type SalesTotalCalcTypes = {
  goodsAmount: string | number;
  goodsNum: string | number;
  amountExcludeAllocationAmount: string | number;
  discountedAllocationAmount: string | number;
};

export type SaleAddOrderFormDetailRequest = SaleOrderDetailRequest;
