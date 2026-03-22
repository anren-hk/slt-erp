import { maxBillDetailNum } from '@/constants/bill';
import { ExportBusinessType } from '@slt/biz-ui';
import { StatementBillStatusType } from '@slt/utils';

/** 核实对账单弹窗文案 */
export const VERIFY_STATEMENT_MODAL_TEXT =
  '是否确认账单已核实完成，核实完成后账单将进入结算中，结算中的账单不再允许增加对账单据';
/** 核实对账单弹窗提示文案 */
export const VERIFY_STATEMENT_MODAL_SECONDARY_TEXT =
  '操作时会自动过滤账单状态非待核实状态的账单';
/** 去收款弹窗提示文案 */
export const GO_TO_RECEIPT_MODAL_TEXT = '是否确认对所选对账单进行收款';
/** 去收款弹窗提示文案 */
export const GO_TO_RECEIPT_MODAL_SECONDARY_TEXT_LIST = [
  '1、仅支持对结算中的对账单进行收款，待核实和已完成对账单会自动过滤',
  '2、去收款时，会自动过滤掉待收金额为0的单据',
  `3、单次收款最多只支持${maxBillDetailNum}张单据，超过后会自动过滤`,
];
/** 详情页去收款弹窗提示文案 */
export const GO_TO_RECEIPT_DETAIL_MODAL_TEXT = [
  '1、去收款时，会自动过滤掉待收金额为0的单据',
  `2、单次收款最多只支持${maxBillDetailNum}张单据，超过后会自动过滤`,
];
/** 去付款弹窗提示文案 */
export const GO_TO_PAYMENT_MODAL_TEXT = '是否确认对所选对账单进行付款';
/** 去付款弹窗提示文案 */
export const GO_TO_PAYMENT_MODAL_SECONDARY_TEXT_LIST = [
  '1、仅支持对结算中的对账单进行付款，待核实和已完成对账单会自动过滤',
  '2、去付款时，会自动过滤掉待付金额为0的单据',
  `3、单次付款最多只支持${maxBillDetailNum}张单据，超过后会自动过滤`,
];
/** 详情页去付款弹窗提示文案 */
export const GO_TO_PAYMENT_DETAIL_MODAL_TEXT = [
  '1、去付款时，会自动过滤掉待付金额为0的单据',
  `2、单次付款最多只支持${maxBillDetailNum}张单据，超过后会自动过滤`,
];
/** 标记对账完成弹窗文案 */
export const MARK_FINISH_STATEMENT_MODAL_TEXT = '是否确认所选对账单已对账完成';
/** 标记对账完成弹窗提示文案 */
export const MARK_FINISH_STATEMENT_MODAL_SECONDARY_TEXT =
  '操作时会自动过滤账单状态为非结算中状态的账单';
/** 删除账单弹窗文案 */
export const DELETE_STATEMENT_MODAL_TEXT = '是否确认将所勾选的对账单删除';
/** 删除账单弹窗提示文案 */
export const DELETE_STATEMENT_MODAL_SECONDARY_TEXT =
  '仅支持删除待核实状态的对账单，结算中和已完成的账单删除时会自动过滤';

/** 商品应收提示语 */
export const PRODUCT_RECEIVABLE_TIP_TEXT =
  '对账单内所有商品的销售金额合计（销售出库金额-销售退货金额）';
/** 商品应付提示语 */
export const PRODUCT_PAYABLE_TIP_TEXT =
  '对账单内所有商品的采购金额合计（采购入库金额-采购退货金额）';
/** 其他应收提示语 */
export const OTHER_RECEIVABLE_TIP_TEXT =
  '其他应收仅统计跟客户有关的非销售业务产生的应收明细（如其他收入单、费用单），不统计跟销售业务有关的销售出库单、销售退货单';
/** 其他应付提示语 */
export const OTHER_PAYABLE_TIP_TEXT =
  '其他应付仅统计跟供应商有关的非采购业务产生的应付明细（如其他收入单、费用单），不统计跟采购业务有关的采购入库单、采购退货单等';
/** 调账金额提示语 */
export const ADJUST_AMOUNT_TIP_TEXT = '统计对账单内所有调账单的调账金额合计值';
/** 合计应收提示语 */
export const TOTAL_RECEIVABLE_TIP_TEXT = '合计应收=商品应收+其他应收+调账金额';
/** 合计应付提示语 */
export const TOTAL_PAYABLE_TIP_TEXT = '合计应付=商品应付+其他应付+调账金额';
/** 商品已收提示语 */
export const PRODUCT_RECEIVED_TIP_TEXT =
  '商品已收取所有商品维度结算的已收金额合计';
/** 商品已付提示语 */
export const PRODUCT_PAID_TIP_TEXT = '商品已付取所有商品维度结算的已付金额合计';
/** 其他已收提示语 */
export const OTHER_RECEIVED_TIP_TEXT =
  '其他已收取对账单内所有费用单、其他收入单、调账单、期初应收单的已收金额合计';
/** 其他已付提示语 */
export const OTHER_PAID_TIP_TEXT =
  '其他已付取对账单内所有费用单、其他收入单、调账单、期初应付单的已付金额合计';
/** 合计收款金额提示语 */
export const TOTAL_RECEIVED_TIP_TEXT = '合计收款金额=商品已收+其他已收';
/** 合计付款金额提示语 */
export const TOTAL_PAID_TIP_TEXT = '合计付款金额=商品已付+其他已付';
/** 剩余待收金额提示语 */
export const REMAIN_RECEIVABLE_TIP_TEXT = '剩余待收金额=合计应收-合计收款金额';
/** 剩余待付金额提示语 */
export const REMAIN_PAYABLE_TIP_TEXT = '剩余待付金额=合计应付-合计付款金额';

/** 商品应收提示 */
export const PRODUCT_RECEIVABLE_ALERT_TEXT =
  '商品应收仅统计跟商品有关的单据，即销售出库单、销售退货单，不会统计费用单、其他收入单等，影响其他应收的单据请看标签【其他应收及调账】';
/** 商品应付提示 */
export const PRODUCT_PAYABLE_ALERT_TEXT =
  '商品应付仅统计跟商品有关的单据，即采购入库单、采购退货单、销售出库单（分销/代销业务）、销售退货单（分销/代销业务），不会统计费用单、其他收入单等，影响其他应付的单据请看标签【其他应付及调账】';
/** 对账单详情——商品应收——商品汇总——商品总重量 */
export const GOOD_TOTAL_WEIGHT_COLUMN_TIP =
  '商品总重量=商品信息里面该商品的重量*合计销售数量';
/** 对账单详情——商品应收——商品汇总——应收金额 */
export const GOOD_COLLECT_COLUMN_RECEIVABLE_TIP =
  '应收金额=合计销售金额+商品运费收入';
/** 对账单详情——商品应收——商品汇总——应付金额 */
export const GOOD_COLLECT_COLUMN_PAYABLE_TIP =
  '应付金额=合计采购金额+商品运费成本';
/** 对账单详情——商品应收——商品汇总——已收金额 */
export const GOOD_COLLECT_COLUMN_RECEIVED_TIP =
  '统计【商品销售及退货明细】里面分摊到该商品上的所有已收金额合计 ';
/** 对账单详情——商品应收——商品汇总——已付金额 */
export const GOOD_COLLECT_COLUMN_PAID_TIP =
  '统计【商品采购及退货明细】里面分摊到该商品上的所有已付金额合计';
/** 对账单详情——商品应收——退货明细——重量 */
export const GOOD_RETURN_WEIGHT_COLUMN_TIP =
  '取值来源为商品信息里该规格上的重量';
/** 对账单详情——商品应收——退货明细——商品重量 */
export const GOOD_RETURN_TOTAL_WEIGHT_COLUMN_TIP =
  '商品总重量=商品信息里面该商品的重量*数量';
/** 对账单详情——商品应收——退货明细——应收金额 */
export const GOOD_RECEIVABLE_COLUMN_TIP = '应收金额=商品总价+运费收入';
/** 对账单详情——商品应收——退货明细——应付金额 */
export const GOOD_PAYABLE_COLUMN_TIP = '应付金额=商品总价+运费成本';
/** 对账单详情——商品应收——退货明细——已收金额 */
export const GOOD_RECEIVED_COLUMN_TIP =
  '取分配到该商品上的已收金额，分配方式为通过结算到该单据上的已收金额按单据商品明细从上到下的顺序依次按折后金额往下分配，直到把单据已收金额分配完为止';
/** 对账单详情——商品应收——退货明细——已付金额 */
export const GOOD_PAID_COLUMN_TIP =
  '取分配到该商品上的已付金额，分配方式为通过结算到该单据上的已付金额按单据商品明细从上到下的顺序依次按折后金额往下分配，直到把单据已付金额分配完为止';
/** 对账单详情——商品应收——单据明细——商品重量 */
export const BILL_DETAIL_WEIGHT_COLUMN_TIP =
  '商品总重量=商品信息里面该商品的重量*数量';
/** 对账单详情——商品应收——单据明细——实际重量 */
export const BILL_DETAIL_ACTUAL_WEIGHT_COLUMN_TIP =
  '统计物流对账里面该单的实际重量，重量取值优先级：导入重量>称重重量';
/** 对账单详情——商品应收——单据明细——已收金额 */
export const BILL_DETAIL_RECEIVED_COLUMN_TIP =
  '统计结算到该单据上的已收金额（已收金额包含单据上使用预收款的已收+单据上的现结收款的已收+收款单收款的已收）';
/** 对账单详情——商品应收——单据明细——已付金额 */
export const BILL_DETAIL_PAID_COLUMN_TIP =
  '统计结算到该单据上的已付金额（已付金额包含单据上使用预付款的已付+单据上的现结付款的已付+付款单付款的已付）';

/** 对账单详情——其他应收——已收金额 */
export const OTHER_RECEIVED_COLUMN_TIP =
  '统计结算到该单据上的已收金额（已收金额包含单据上的现结收款的已收+收款单收款的已收）';
/** 对账单详情——其他应收——已付金额 */
export const OTHER_PAID_COLUMN_TIP =
  '统计结算到该单据上的已付金额（已付金额包含单据上的现结收款的已付+付款单付款的已付）';

/** 其他应收提示 */
export const OTHER_RECEIVABLE_ALERT =
  '其他应收仅统计跟客户有关的非销售业务产生的应收明细（如其他收入单、费用单、调账单等），不统计跟销售业务有关的销售出库单、销售退货单';
/** 其他应付提示 */
export const OTHER_PAYABLE_ALERT =
  '其他应付仅统计跟供应商有关的非采购业务产生的应付明细（如其他收入单、费用单、调账单等），不统计跟采购业务有关的采购入库单、采购退货单、销售出库单（分销/代销业务）、销售退货单（分销/代销业务）';

export const statementStatusClassMap = {
  [StatementBillStatusType['结算中']]: 'error',
  [StatementBillStatusType['待核实']]: 'warning',
  [StatementBillStatusType['已完成']]: 'success',
};

export const exportBusinessTypeMap = {
  1: ExportBusinessType.客户对账单导出,
  2: ExportBusinessType.供应商对账单导出,
};

export const SPIN_TIP = '正在下载中，请稍后...';

/** 商品总数tips */
export const PRODUCT_TOTAL_SUPPLIER_TIP_TEXT =
  '对账单所有商品的数量合计（采购入库数量-采购退货数量）';
export const PRODUCT_TOTAL_CLIENT_TIP_TEXT =
  '对账单所有商品的数量合计（销售出库数量-销售退货数量）';
