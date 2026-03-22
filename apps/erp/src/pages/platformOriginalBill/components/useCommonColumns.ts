import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import type {
  CommonPlatformOriginalBillSearchDTO,
  FinanceCategoryRespVO,
  StockPlatformBillStatisticsAmountParams,
} from '@slt/services';
import { useCallback, useMemo, useState } from 'react';
import { renderNoWithDifferenceTag } from './renderNoWithDifferenceTag';
import { getCode } from '@/pages/profitList/utils';
import { FinanceProjectType } from '@/components/biz/addFinanceProjectModal/types';
import { TreeType } from '@/components/biz/appConfigForm/formComponents/ProjectSelect';

export const useCommonColumns = <
  DTO extends CommonPlatformOriginalBillSearchDTO,
>() => {
  const [selectedProject, setSelectedProject] =
    useState<FinanceCategoryRespVO>();

  const commonBeforeSearchData = useCallback(
    (searchData: StockPlatformBillStatisticsAmountParams) => {
      if (selectedProject) {
        searchData.categoryNos = getCode(selectedProject, 'code');
      }

      return {
        ...searchData,
        // 账单差异，全部就不传，处理成undefined
        billDifferenceStatus:
          searchData.billDifferenceStatus === -1
            ? undefined
            : searchData.billDifferenceStatus,
      };
    },
    [selectedProject],
  );

  const commonSearchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'collection',
        fieldProps: {
          nameOptions: [
            {
              type: 'batchInput',
              formItemProps: {
                label: '费用单号',
                name: 'expenseBillNoList',
              },
              fieldProps: {
                placeholder: '请输入',
                allowClear: true,
                showConfig: false,
              },
            },
            {
              type: 'batchInput',
              formItemProps: {
                label: '收款单号',
                name: 'receiveBillNoList',
              },
              fieldProps: {
                placeholder: '请输入',
                allowClear: true,
                showConfig: false,
              },
            },
          ],
        },
      },
      {
        type: 'projectSelect',
        formItemProps: {
          label: '利润表项目',
          name: 'categoryNos',
        },
        fieldProps: {
          labelInValue: true,
          allowClear: true,
          manual: true,
          tabItemTypes: [FinanceProjectType.费用项目],
          params: {
            treeType: TreeType['费用项目'],
          },
          onChange: (_: string, project: FinanceCategoryRespVO) => {
            setSelectedProject(project);
          },
        },
      },
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择账单筛选',
          options: [
            {
              label: '全部',
              value: -1,
            },
            { label: '仅显示标记差异的账单', value: 1 },
          ],
        },
        formItemProps: {
          label: '账单筛选',
          name: 'billDifferenceStatus',
        },
      },
    ];
  }, []);

  const commonFirstFiveColumns = useMemo<BizTableColumnType<DTO>[]>(() => {
    return [
      {
        title: '记录编号',
        dataIndex: 'recordNo',
        key: 'recordNo',
      },
      {
        title: '店铺',
        dataIndex: 'shopName',
        key: 'shopName',
      },
      {
        title: '平台类型',
        dataIndex: 'platformTypeText',
        key: 'platformTypeText',
      },
      {
        title: '自定义备注',
        dataIndex: 'customRemark',
        key: 'customRemark',
      },
      {
        title: '账单项目',
        tooltips:
          '账单流水的项目归集逻辑可到【财务-平台对账-账单处理规则】查看及设置',
        dataIndex: 'categoryName',
        key: 'categoryName',
      },
    ];
  }, []);

  const commonProjectBillColumns = useMemo<BizTableColumnType<DTO>[]>(() => {
    return [
      {
        title: '关联利润表项目',
        dataIndex: 'financeCategoryName',
        key: 'financeCategoryName',
      },
      {
        title: '费用单号',
        dataIndex: 'expenseBillNo',
        key: 'expenseBillNo',
        width: 'billNo',
        render: (value: string, record) => {
          return renderNoWithDifferenceTag({
            exceptionStatus: record.expenseBillDifferenceStatus,
            value,
          });
        },
      },
      {
        title: '收款单号',
        dataIndex: 'receiveBillNo',
        key: 'receiveBillNo',
        width: 'billNo',
        render: (value: string, record) => {
          return renderNoWithDifferenceTag({
            exceptionStatus: record.receiveBillDifferenceStatus,
            value,
          });
        },
      },
    ];
  }, []);

  return {
    commonBeforeSearchData,
    commonSearchColumns,
    commonFirstFiveColumns,
    commonProjectBillColumns,
  };
};
