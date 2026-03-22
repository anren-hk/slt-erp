import type { EditableTableRef, IOption } from '@slt/base-ui';
import type { PickOptional } from '@slt/base-utils';
import type { BasicShopSearchInputDTO } from '@slt/services';
import type { CommonSelectEnumString } from '@slt/utils';
import type { RefObject } from 'react';

export interface TargetSettingDetailTableProps {
  totalTarget?: number;
  decomposeMonth: boolean;
  decomposeDept: boolean;
  decomposeShop: boolean;
  /** 考核指标 */
  assessIndex: number;
  /** 考核时间方式 */
  assessType: number;
  /** 考核维度 */
  assessDimension: number;
  isView: boolean;
  editableTableRef: RefObject<EditableTableRef>;
  isHasEdit: React.MutableRefObject<boolean>;
  value?: StockSaleTargetCreateDetailFormValue[];
  onChange?: (value: StockSaleTargetCreateDetailFormValue[]) => void;
}

type ObjectIdType =
  | IOption[]
  | PickOptional<BasicShopSearchInputDTO, 'extra'>[];

export interface StockSaleTargetCreateDetailFormValue {
  /** 唯一标识 */
  uid: string;
  id?: string;
  /** 部门id */
  deptId?: IOption[];
  /** 部门名称 */
  deptName?: string;
  /** 店铺id */
  shopId?: PickOptional<BasicShopSearchInputDTO, 'extra'>[];
  /** 店铺名称 */
  shopName?: string;
  /** 过滤选择的店铺数据 */
  isShopNeedDelete?: boolean;
  /** 商品id */
  goodsId?: CommonSelectEnumString[];
  /** 商品名称 */
  goodsName?: string;
  /** 对象id，即是部门又是店铺id */
  objectId?: ObjectIdType;
  /** 公司+分解到月时，月份字段 */
  month?: string;
  /** 目标 */
  targetValue?: number;
  targetRate?: number;
  /** 在部门分解到店铺的情况下，用户是否手动输入目标值标识 */
  targetManualInput?: boolean;
  finished?: number;
  unfinished?: number;
  completeRate?: number;
  /**
   * 分解到月时，月份数组
   * 例如: [1,2,...12]
   */
  monthList?: number[];
  /**
   * 分解到月时，月份的目标金额数组
   */
  targetValueList?: number[];
  children?: StockSaleTargetCreateDetailFormValue[];
  // 自定义字段，前端需要
  // 全年目标值
  yearTargetValue?: number;
  /** 在部门分解到店铺的情况下，用户是否手动输入目标值标识 */
  yearTargetManualInput?: boolean;
  // 自定义字段，前端需要
  yearTargetRate?: number;
  // 自定义字段，前端需要
  // 全年待分配金额
  yearAwaitDistributionAmount?: number;
  month1TargetValue?: number;
  month1TargetRate?: number;
  /** 在部门分解到店铺的情况下，用户是否手动输入目标值标识 */
  month1TargetManualInput?: boolean;
  month2TargetValue?: number;
  month2TargetRate?: number;
  month2TargetManualInput?: boolean;
  month3TargetValue?: number;
  month3TargetRate?: number;
  month3TargetManualInput?: boolean;
  month4TargetValue?: number;
  month4TargetRate?: number;
  month4TargetManualInput?: boolean;
  month5TargetValue?: number;
  month5TargetRate?: number;
  month5TargetManualInput?: boolean;
  month6TargetValue?: number;
  month6TargetRate?: number;
  month6TargetManualInput?: boolean;
  month7TargetValue?: number;
  month7TargetRate?: number;
  month7TargetManualInput?: boolean;
  month8TargetValue?: number;
  month8TargetRate?: number;
  month8TargetManualInput?: boolean;
  month9TargetValue?: number;
  month9TargetRate?: number;
  month9TargetManualInput?: boolean;
  month10TargetValue?: number;
  month10TargetRate?: number;
  month10TargetManualInput?: boolean;
  month11TargetValue?: number;
  month11TargetRate?: number;
  month11TargetManualInput?: boolean;
  month12TargetValue?: number;
  month12TargetRate?: number;
  month12TargetManualInput?: boolean;
}
