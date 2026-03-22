import { BankAccountSelect } from './formComponents/BankAccountSelect';
import { ClientSelect } from './formComponents/ClientSelect';
import { FareTemplateIncomeSelect } from './formComponents/FareTemplateIncomeSelect';
import { LogisticsCompanySelect } from './formComponents/LogisticsCompanySelect';
import { SettlementMethodSelect } from './formComponents/SettlementMethodSelect';
import { ShopSelect } from './formComponents/ShopSelect';
import { StaffSelect } from './formComponents/StaffSelect';
import { SupplierSelect } from './formComponents/SupplierSelect';
import { WarehouseSelect } from './formComponents/WarehouseSelect';
import { IncomeProjectSelect } from './formComponents/IncomeProjectSelect';
import { CostProjectSelect } from './formComponents/CostProjectSelect';
import { ProjectSelect } from './formComponents/ProjectSelect';
import { AccountSelect } from './formComponents/AccountSelect';
// import { GoodsSkuSelect } from './formComponents/goodsSkuSelect/GoodsSkuSelect';
import { GoodsTableSelect } from './formComponents/goodsTableSelect/GoodsTableSelect';
import ReturnLogisticsCompanySelect from './formComponents/ReturnLogisticsCompanySelect';
import { WarehouseTableSelect } from './formComponents/warehouseTableSelect/WarehouseTableSelect';
import { ShopTableSelect } from './formComponents/shopTableSelect/ShopTableSelect';
import { StaffTableSelect } from './formComponents/staffTableSelect/StaffTableSelect';
import { SupplierTableSelect } from './formComponents/supplierTableSelect/SupplierTableSelect';
import { ClientTableSelect } from './formComponents/clientTableSelect/ClientTableSelect';
import { AccountTableSelect } from './formComponents/accountTableSelect/AccountTableSelect';
import { GoodsTagSelect } from './formComponents/GoodsTagSelect';
import { BillsProjectSelect } from './formComponents/billsProjectSelect/BillsProjectSelect';
import { MerchantCreateCategorySelect } from './formComponents/MerchantCreateCategorySelect';
import {
  InputNumberWithAuth,
  type InputNumberWithAuthProps,
} from './formComponents/InputNumberWithAuth';
import { useCallback, type ComponentProps, type ComponentType } from 'react';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

type RenderFormItem<C extends ComponentType<any>> = (props: {
  fieldProps: ComponentProps<C>;
}) => JSX.Element;

const createEntry = <C extends ComponentType<any>>(Comp: C) => ({
  renderFormItem: (({ fieldProps }) => (
    <Comp {...fieldProps} />
  )) as RenderFormItem<C>,
});

/**
 * 获取带权限控制的数值显示 title 的 Hook
 * @description 用于可编辑表格单元格的 tooltip 显示，根据成本权限决定是否显示真实值
 */
const useInputNumberWithAuthDisplayTitle = () => {
  const { costVisible } = useCostAuthContext();

  return useCallback(
    (value: unknown): string | undefined => {
      // 无权限时不显示 title，避免泄露敏感数据
      if (!costVisible) {
        return undefined;
      }
      // 有权限时显示真实值（仅处理 string 和 number 类型）
      if (typeof value === 'string') {
        return value;
      }
      if (typeof value === 'number') {
        return String(value);
      }
      return undefined;
    },
    [costVisible],
  );
};

/**
 * 自定义配置表单组件
 * 主要是基础资料场景的选择组件
 * @author situ
 */
export const appValueTypeMap = {
  // 员工组件
  staffSelect: createEntry(StaffSelect),
  // 店铺组件
  shopSelect: createEntry(ShopSelect),
  // 仓库组件
  warehouseSelect: createEntry(WarehouseSelect),
  // 物流公司组件
  logisticsCompanySelect: createEntry(LogisticsCompanySelect),
  // 供应商组件
  supplierSelect: createEntry(SupplierSelect),
  // 客户组件
  clientSelect: createEntry(ClientSelect),
  // 结算方式组件
  settlementMethodSelect: createEntry(SettlementMethodSelect),
  // 运费收入模板组件
  fareTemplateIncomeSelect: createEntry(FareTemplateIncomeSelect),
  // 运费成本模板组件
  // fareTemplateCostSelect: createEntry(FareTemplateCostSelect),
  // 结算方式组件
  bankAccountSelect: createEntry(BankAccountSelect),
  // 收入项目组件
  incomeProjectSelect: createEntry(IncomeProjectSelect),
  // 费用项目组件
  costProjectSelect: createEntry(CostProjectSelect),
  // 项目组件
  projectSelect: createEntry(ProjectSelect),
  // 账户组件
  accountSelect: createEntry(AccountSelect),
  // // 商品sku选择组件
  // goodsSkuSelect: createEntry(GoodsSkuSelect),
  // 商品下拉列表选择组件
  goodsTableSelect: createEntry(GoodsTableSelect),
  // 退货物流公司选择组件
  returnLogisticsCompanySelect: createEntry(ReturnLogisticsCompanySelect),
  // 仓库表格下拉选择组件（带显示停用多选）
  warehouseTableSelect: createEntry(WarehouseTableSelect),
  // 店铺表格下拉选择组件（带显示停用多选）
  shopTableSelect: createEntry(ShopTableSelect),
  // 职员（业务员）下拉选择组件（带显示停用多选）
  staffTableSelect: createEntry(StaffTableSelect),
  // 供应商表格下拉选择组件（带显示停用多选）
  supplierTableSelect: createEntry(SupplierTableSelect),
  // 客户表格下拉选择组件（带显示停用多选）
  clientTableSelect: createEntry(ClientTableSelect),
  // 账户表格下拉选择组件（带显示停用多选）
  accountTableSelect: createEntry(AccountTableSelect),
  // 商品标签选择组件
  goodsTagSelect: createEntry(GoodsTagSelect),
  // 平台账单项目选择组件
  billsProjectSelect: createEntry(BillsProjectSelect),
  // 商户创建分类选择组件
  merchantCreateCategorySelect: createEntry(MerchantCreateCategorySelect),
  // 带权限的数值输入框组件
  inputNumberWithAuth: {
    renderFormItem: ({
      fieldProps,
    }: {
      fieldProps: InputNumberWithAuthProps;
    }) => <InputNumberWithAuth {...fieldProps} />,
    useGetDisplayTitle: useInputNumberWithAuthDisplayTitle,
  },
};
