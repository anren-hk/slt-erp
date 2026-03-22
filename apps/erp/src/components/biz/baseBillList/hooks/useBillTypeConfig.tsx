import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  BillOriginType,
  BillTypeEnum,
  CommonBillStatusType,
  FinanceBillStatusType,
  SupplierType,
  TenantQueryNamePrintingType,
  enumToOptions,
} from '@slt/utils';
import { useCallback, useMemo } from 'react';
import type { BaseBillType } from './useColumns';
import type { QueryFormListItem } from '@slt/biz-ui';
import dayjs from 'dayjs';
import {
  basicMerchantBaseInfoSelectInput,
  basicSupplierMerchantSelectInput,
  distributorMerchantSelectInputMore,
  iacUserSelectInputMore,
} from '@slt/services';

type Props = {
  type: BaseBillType;
};

export const useBillTypeConfig = ({ type }: Props) => {
  const { openTab } = useOpenTab();

  const viewRoute = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
        return routerMap.payBillView.route;
      case BillTypeEnum['收款单']:
        return routerMap.receivedBillView.route;
      case BillTypeEnum['费用单']:
        return routerMap.expenseSheetView.route;
      case BillTypeEnum['其他收入单']:
        return routerMap.otherIncomeSheetView.route;
    }
  }, [type]);

  const addRoute = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
        return routerMap.payBillAdd.route;
      case BillTypeEnum['收款单']:
        return routerMap.receivedBillAdd.route;
      case BillTypeEnum['费用单']:
        return routerMap.expenseSheetAdd.route;
      case BillTypeEnum['其他收入单']:
        return routerMap.otherIncomeSheetAdd.route;
    }
  }, [type]);

  const authIds: Record<string, string> | undefined = useMemo(() => {
    switch (type) {
      case BillTypeEnum['付款单']:
        return authIdsMap.payBillList;
      case BillTypeEnum['收款单']:
        return authIdsMap.receivedBill;
      case BillTypeEnum['费用单']:
        return authIdsMap.expenseSheetList;
      case BillTypeEnum['其他收入单']:
        return authIdsMap.otherIncomeSheetList;
      default:
        return undefined;
    }
  }, [type]);

  const billDataTimeSearchColumn = useMemo(
    (): QueryFormListItem => ({
      key: 'billDateTime',
      type: 'rangePicker',
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
      },
      fieldProps: {
        placeholder: '请选择单据日期',
        needMinDate: true,
        allowClear: true,
        fieldNames: {
          start: 'billDateTimeStart',
          end: 'billDateTimeEnd',
        },
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
    }),
    [],
  );

  const labelValueSearchColumn = useMemo((): QueryFormListItem => {
    switch (type) {
      case BillTypeEnum['收款单']:
      case BillTypeEnum['付款单']:
        return {
          key: 'remark',
          type: 'input',
          formItemProps: {
            label: '单据备注',
            name: 'remark',
          },
          fieldProps: {
            placeholder: '请输入单据备注',
          },
        };
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return {
          key: 'labelValue',
          type: 'input',
          formItemProps: {
            label: '快速查询',
            name: 'labelValue',
          },
          fieldProps: {
            placeholder: '请输入单据编号/备注查询',
          },
        };
    }
  }, [type]);

  const salesManIdListSearchColumn = useMemo(
    (): QueryFormListItem => ({
      key: 'salesManIdList',
      type: 'staffTableSelect',
      formItemProps: {
        label: '业务员',
        name: 'salesManIdList',
      },
      fieldProps: {
        mode: 'multiple',
        placeholder: '请选择业务员',
      },
    }),
    [],
  );

  const billStatusSearchColumn = useMemo((): QueryFormListItem => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return {
          key: 'billStatus',
          type: 'select',
          formItemProps: { label: '单据状态', name: 'billStatusList' },
          fieldProps: {
            placeholder: '请选择单据状态',
            mode: 'multiple',
            maxTagCount: 'responsive',
            options: enumToOptions(FinanceBillStatusType),
          },
        };
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return {
          key: 'billStatus',
          type: 'select',
          formItemProps: { label: '单据状态', name: 'billStatus' },
          fieldProps: {
            placeholder: '请选择单据状态',
            options: enumToOptions(CommonBillStatusType),
          },
        };
    }
  }, [type]);

  const customerIdListSearchColumn = useMemo((): QueryFormListItem => {
    switch (type) {
      case BillTypeEnum['付款单']:
        return {
          key: 'customerIdList',
          type: 'supplierTableSelect',
          formItemProps: { name: 'customerIdList', label: '供应商' },
          fieldProps: {
            mode: 'multiple',
            placeholder: '请选择供应商',
            params: {
              supplierType: SupplierType.全部,
              merchantSupplierTypeList: [
                TenantQueryNamePrintingType.普通供应商,
                TenantQueryNamePrintingType.出版社,
              ],
            },
            selectTableProps: {
              selectField: 'key',
            },
            request: basicSupplierMerchantSelectInput,
          },
        };
      case BillTypeEnum['收款单']:
        return {
          key: 'customerIdList',
          type: 'clientTableSelect',
          formItemProps: { name: 'customerIdList', label: '客户' },
          fieldProps: {
            mode: 'multiple',
            placeholder: '请选择客户',
          },
        };
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return {
          key: 'customerIdList',
          type: 'apiSelect',
          formItemProps: { name: 'customerIdList', label: '结算单位' },
          fieldProps: {
            mode: 'multiple',
            placeholder: '请选择结算单位',
            request: basicMerchantBaseInfoSelectInput,
          },
        };
    }
  }, [type]);

  const createTypeSearchColumn = useMemo((): QueryFormListItem => {
    switch (type) {
      case BillTypeEnum['付款单']:
      case BillTypeEnum['收款单']:
        return {
          type: 'select',
          formItemProps: { label: '单据来源', name: 'createTypeList' },
          fieldProps: {
            placeholder: '请选择',
            mode: 'multiple',
            maxTagCount: 'responsive',
            options: enumToOptions(BillOriginType, [
              BillOriginType['物流对账生成'],
              BillOriginType['平台账单归集创建'],
            ]),
          },
        };
      case BillTypeEnum['费用单']:
        return {
          key: 'createType',
          type: 'select',
          formItemProps: { label: '单据来源', name: 'createType' },
          fieldProps: {
            placeholder: '请选择单据来源',
            options: enumToOptions(BillOriginType, [
              BillOriginType['协同创建'],
              BillOriginType['对账创建'],
            ]),
          },
        };
      case BillTypeEnum['其他收入单']:
        return {
          key: 'createType',
          type: 'select',
          formItemProps: { label: '单据来源', name: 'createType' },
          fieldProps: {
            placeholder: '请选择单据来源',
            options: enumToOptions(BillOriginType, [
              BillOriginType['协同创建'],
              BillOriginType['物流对账生成'],
              BillOriginType['对账创建'],
              BillOriginType['平台账单归集创建'],
            ]),
          },
        };
    }
  }, [type]);

  const toDetailPage = useCallback(
    (id: string) => {
      openTab(viewRoute, { search: { id } });
    },
    [openTab, viewRoute],
  );

  const toAddPage = useCallback(() => {
    openTab(addRoute);
  }, [addRoute, openTab]);

  return {
    authIds,
    billDataTimeSearchColumn,
    labelValueSearchColumn,
    salesManIdListSearchColumn,
    billStatusSearchColumn,
    createTypeSearchColumn,
    customerIdListSearchColumn,
    toDetailPage,
    toAddPage,
    openTab,
  };
};
