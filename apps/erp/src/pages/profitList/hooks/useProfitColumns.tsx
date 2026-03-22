import { type BizTableColumnType, type QueryFormListItem } from '@slt/biz-ui';
import {
  CaretDownOutlined,
  CaretRightOutlined,
  ColumnWidth,
  Flex,
  QuestionCircleOutlined,
  Tooltip,
  Typography,
  type NewFormInstance,
} from '@slt/base-ui';
import {
  DimensionTypeEnum,
  type CategoryReportAddLevelRecord,
  type DetailTabSearchParams,
  type DimensionReportAddLevelRecord,
  type DimensionSearchDataType,
  type FinanceRecordReportDimensionFormValues,
  type ProfitTableData,
} from '../type';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { MapString } from '@slt/services';
import { DEFAULT_AMOUNT } from '@slt/utils';
import clsx from 'clsx';
import { getCode, getDateRange } from '../utils';
import { useCallback, useMemo, useState } from 'react';
import { authIdsMap } from '@/constants/authIds';
import { defaultDateFormat } from '@slt/base-utils';
import { billTypeList, businessTypeList } from '../constants';
import { PickerWithBtnSelect } from '../components/PickerWithBtnSelect';
import dayjs from 'dayjs';

type UseProfitColumnsOptions = {
  form: NewFormInstance<FinanceRecordReportDimensionFormValues>;
  /** 已展开的key */
  expandedRowKeys: string[];
  onExpand: (record: CategoryReportAddLevelRecord) => void;
  tableData: ProfitTableData;
  searchData?: FinanceRecordReportDimensionFormValues;
  setDimensionData: React.Dispatch<
    React.SetStateAction<DimensionTypeEnum | undefined>
  >;
  setDimensionItemNameMap: React.Dispatch<
    React.SetStateAction<MapString | undefined>
  >;
  dimensionData?: DimensionTypeEnum;
  dimensionItemNameMap?: MapString;
};

export const useProfitColumns = (options: UseProfitColumnsOptions) => {
  const {
    form,
    tableData,
    expandedRowKeys,
    searchData,
    onExpand,
    setDimensionData,
    setDimensionItemNameMap,
    dimensionData,
    dimensionItemNameMap,
  } = options;
  const { openTab } = useOpenTab();
  const [staticsType, setStaticsType] = useState<
    'dimensionItemIdListByShop' | 'dimensionItemIdListByClient'
  >('dimensionItemIdListByShop');

  const handleToDetail = useCallback(
    (options: {
      record: (CategoryReportAddLevelRecord | DimensionReportAddLevelRecord) & {
        isProject?: boolean;
        project?: boolean;
      };
      /** 店铺或者客户id */
      id?: string;
      hasYear?: boolean;
      needAllId?: boolean;
    }) => {
      const { record, id, hasYear = false, needAllId = false } = options;
      let dimensionSearchData: DimensionSearchDataType = {
        shopIdList: [],
        merchantBaseInfoIdList: [],
        billTypeList: [],
        businessTypeList: [],
      };
      if ((id || needAllId) && dimensionData && dimensionItemNameMap) {
        let ids;
        if (needAllId) {
          ids = Object.keys(dimensionItemNameMap);
        }
        if (dimensionData === DimensionTypeEnum.店铺维度) {
          const shopIdList = id ? [id] : ids;
          dimensionSearchData = {
            shopIdList,
            billTypeList: billTypeList,
            businessTypeList: businessTypeList,
          };
        } else {
          const merchantBaseInfoIdList = id ? [id] : ids;
          dimensionSearchData = {
            merchantBaseInfoIdList,
          };
        }
      }

      const projectCategoryNos =
        record?.project || record?.isProject
          ? []
          : getCode(record, 'categoryNo');

      const tabSearch: DetailTabSearchParams = {
        categoryNos: [
          {
            label: record.categoryName,
            value:
              record?.project || record?.isProject
                ? record.categoryNo
                : undefined,
          },
        ],
        // 当前record如果不是project，需要获取子集所有的projectNo
        projectCategoryNos,
        ...dimensionSearchData,
      };
      if (searchData?.queryMonth) {
        const date = dayjs(searchData.queryMonth);
        let startTime;
        let endTime;
        if (hasYear) {
          startTime = date.startOf('year').format(defaultDateFormat.day);
          endTime = date.endOf('year').format(defaultDateFormat.day);
        } else {
          const [start, end] = getDateRange(
            searchData.queryMonth,
            searchData.queryCycle,
          );
          startTime = start;
          endTime = end;
        }

        tabSearch.billDateRange = [dayjs(startTime), dayjs(endTime)];
        tabSearch.startTime = startTime;
        tabSearch.endTime = endTime;
      }

      openTab(routerMap.profitDetailLedger.route, {
        tabSearch,
      });
    },
    [
      openTab,
      searchData?.queryMonth,
      searchData?.queryCycle,
      dimensionData,
      dimensionItemNameMap,
    ],
  );

  const searchColumns = useMemo(
    () =>
      [
        {
          renderFormItem: () => {
            return <PickerWithBtnSelect />;
          },
        },
        {
          type: 'collection',
          fieldProps: {
            onSelectChange: (
              value:
                | 'dimensionItemIdListByShop'
                | 'dimensionItemIdListByClient',
            ) => {
              setStaticsType(value);
              setDimensionItemNameMap(undefined);
              form.setFieldValue('dimensionItemIdListByShop', undefined);
              form.setFieldValue('dimensionItemIdListByClient', undefined);
            },
            nameOptions: [
              {
                type: 'shopSelect',
                formItemProps: {
                  label: '按店铺统计',
                  name: 'dimensionItemIdListByShop',
                },
                fieldProps: {
                  placeholder: '请输入',
                  allowClear: true,
                  showConfig: false,
                  mode: 'multiple',
                  labelInValue: true,
                  params: {
                    permission: false,
                  },
                  onChange: (value: string[]) => {
                    if (value.length) {
                      setDimensionData(DimensionTypeEnum.店铺维度);
                    } else {
                      setDimensionData(undefined);
                      setDimensionItemNameMap(undefined);
                    }
                  },
                },
              },
              {
                type: 'clientSelect',
                formItemProps: {
                  label: '按客户统计',
                  name: 'dimensionItemIdListByClient',
                },
                fieldProps: {
                  placeholder: '请输入',
                  allowClear: true,
                  showConfig: false,
                  mode: 'multiple',
                  labelInValue: true,
                  params: {
                    permission: false,
                  },
                  onChange: (value: string[]) => {
                    if (value.length) {
                      setDimensionData(DimensionTypeEnum.客户维度);
                    } else {
                      setDimensionData(undefined);
                      setDimensionItemNameMap(undefined);
                    }
                  },
                },
              },
            ],
          },
        },
        {
          type: 'select',
          key: 'filterZero',
          formItemProps: {
            label: '项目过滤',
            name: 'filterZero',
          },
          fieldProps: {
            allowClear: false,
            options: [
              { label: '显示全部', value: 1 },
              { label: '不显示发生额为0的项目', value: 2 },
            ],
          },
        },
      ] as QueryFormListItem[],
    [setStaticsType, setDimensionData, setDimensionItemNameMap, form],
  );

  // 计算实际行号的函数
  const calculateActualRowIndex = (
    allData: ProfitTableData,
    currentRecord: CategoryReportAddLevelRecord,
    expandedKeys: string[],
  ): number => {
    let rowIndex = 1; // 从1开始计数

    // 递归函数，用于遍历数据并计算行号
    const traverse = (data: ProfitTableData, shouldCount = true): boolean => {
      for (const item of data) {
        // 如果找到了当前记录，返回true表示已找到
        if (item.id === currentRecord.id) {
          return true;
        }

        // 如果应该计数，增加行号
        if (shouldCount) {
          rowIndex++;
        }

        // 如果当前项有子项且已展开，则遍历子项
        if (item.children && expandedKeys.includes(item.id)) {
          // 如果在子项中找到了目标记录，返回true
          const found = traverse(item.children, shouldCount);
          if (found) {
            return true;
          }
        }
      }
      return false;
    };

    // 开始遍历整个数据集
    traverse(allData);
    return rowIndex;
  };

  const tableColumns: BizTableColumnType<CategoryReportAddLevelRecord>[] = [
    {
      title: '+',
      key: '+',
      hidden: true,
      needExport: true,
    },
    {
      width: ColumnWidth.RowIndex,
      title: '行次',
      key: 'rowNumber',
      render: (_: unknown, record: CategoryReportAddLevelRecord) => {
        return (
          <Typography.Text>
            {calculateActualRowIndex(tableData, record, expandedRowKeys)}
          </Typography.Text>
        );
      },
    },
    {
      width: 'billNo',
      title: '项目编码',
      key: 'categoryNo',
      render: (text: string) => {
        return (
          <Typography.Text title={text} ellipsis>
            {text}
          </Typography.Text>
        );
      },
    },
    {
      width: 300,
      title: '项目名称',
      key: 'categoryName',
      render: (text: string, record: CategoryReportAddLevelRecord) => {
        if (!record.children || record.children.length === 0) {
          return (
            <Typography.Text
              style={{
                marginLeft: `${(record.level + 1) * 10}px`,
              }}
              title={text}
              ellipsis
              className={clsx({ 'text-base font-strong': record.level === 0 })}
            >
              {text}
            </Typography.Text>
          );
        }
        return (
          <div
            onClick={() => onExpand(record)}
            style={{
              cursor: 'pointer',
              marginLeft: `${record.level * 10}px`,
            }}
          >
            {expandedRowKeys.includes(record.id) ? (
              <CaretDownOutlined />
            ) : (
              <CaretRightOutlined />
            )}
            <Typography.Text
              ellipsis
              title={text}
              className={clsx({ 'text-base font-strong': record.level === 0 })}
            >
              {text}
            </Typography.Text>
          </div>
        );
      },
    },
  ];

  const dynamicColumns = useMemo(() => {
    if (dimensionItemNameMap) {
      const dimensionItemKeys = Object.keys(dimensionItemNameMap);

      return dimensionItemKeys.map((key) => ({
        title: dimensionItemNameMap[key] as string,
        key: key,
        children: [
          {
            width: 120,
            title: '本期发生额',
            tooltips: '本期发生额指当前选择时间范围的发生额',
            key: 'monthly',
            render: (_: string, record: DimensionReportAddLevelRecord) => {
              const { detailList } = record;
              const currentData = detailList?.find(
                (item) => item.dimensionItemId === key,
              );
              const text = currentData?.monthly;
              const values = text === '0' ? DEFAULT_AMOUNT : text;
              if (record.categoryName === '【利润】') {
                return (
                  <Typography.Text title={values} ellipsis>
                    {values}
                  </Typography.Text>
                );
              }
              return (
                <Typography.Link
                  onClick={() => handleToDetail({ record, id: key })}
                  authId={{
                    authId: authIdsMap.profitList.detail,
                    authType: 'text',
                  }}
                  title={values}
                  ellipsis
                >
                  {values}
                </Typography.Link>
              );
            },
          },
          {
            width: 120,
            title: '本年累计发生额',
            key: 'yearly',
            render: (_: string, record: DimensionReportAddLevelRecord) => {
              const { detailList } = record;
              const currentData = detailList?.find(
                (item) => item.dimensionItemId === key,
              );
              const text = currentData?.yearly;
              const values = text === '0' ? DEFAULT_AMOUNT : text;
              if (record.categoryName === '【利润】') {
                return (
                  <Typography.Text title={values} ellipsis>
                    {values}
                  </Typography.Text>
                );
              }
              return (
                <Typography.Link
                  onClick={() =>
                    handleToDetail({ record, id: key, hasYear: true })
                  }
                  authId={{
                    authId: authIdsMap.profitList.detail,
                    authType: 'text',
                  }}
                  title={values}
                  ellipsis
                >
                  {values}
                </Typography.Link>
              );
            },
          },
        ],
      })) as unknown as BizTableColumnType<DimensionReportAddLevelRecord>[];
    }
    return [
      {
        width: 'action',
        title: '本期发生额',
        tooltips: '本期发生额指当前选择时间范围的发生额',
        key: 'monthAmount',
        render: (text: string, record: CategoryReportAddLevelRecord) => {
          const txt = text === '0' ? DEFAULT_AMOUNT : text;
          if (record.categoryName === '【利润】') {
            return (
              <Typography.Text title={txt} ellipsis>
                {txt}
              </Typography.Text>
            );
          }
          return (
            <Typography.Link
              onClick={() => handleToDetail({ record })}
              authId={{
                authId: authIdsMap.profitList.detail,
                authType: 'text',
              }}
              title={txt}
              ellipsis
            >
              {txt}
            </Typography.Link>
          );
        },
      },
      {
        width: 'action',
        title: '本年累计发生额',
        key: 'yearAmount',
        render: (text: string, record: CategoryReportAddLevelRecord) => {
          const txt = text === '0' ? DEFAULT_AMOUNT : text;
          if (record.categoryName === '【利润】') {
            return (
              <Typography.Text title={txt} ellipsis>
                {txt}
              </Typography.Text>
            );
          }
          return (
            <Typography.Link
              onClick={() => handleToDetail({ record, hasYear: true })}
              authId={{
                authId: authIdsMap.profitList.detail,
                authType: 'text',
              }}
              title={txt}
              ellipsis
            >
              {txt}
            </Typography.Link>
          );
        },
      },
    ] as BizTableColumnType<CategoryReportAddLevelRecord>[];
  }, [dimensionItemNameMap, handleToDetail]);

  const dynamicCommonColumns = useMemo(() => {
    if (!dimensionItemNameMap || !dimensionData) {
      return [];
    }

    const themeTitle =
      searchData?.dimension === DimensionTypeEnum.店铺维度 ? '店铺' : '客户';
    return [
      {
        title: `${themeTitle}合计`,
        key: 'total',
        children: [
          {
            width: 120,
            title: '本期发生额',
            tooltips: '本期发生额指当前选择时间范围的发生额',
            key: 'totalMonthly',
            render: (text: string, record: CategoryReportAddLevelRecord) => {
              const txt = text === '0' ? DEFAULT_AMOUNT : text;
              if (record.categoryName === '【利润】') {
                return (
                  <Typography.Text title={txt} ellipsis>
                    {txt}
                  </Typography.Text>
                );
              }
              return (
                <Typography.Link
                  onClick={() => handleToDetail({ record, needAllId: true })}
                  authId={{
                    authId: authIdsMap.profitList.detail,
                    authType: 'text',
                  }}
                  title={txt}
                  ellipsis
                >
                  {txt}
                </Typography.Link>
              );
            },
          },
          {
            width: 120,
            title: '本年累计发生额',
            key: 'totalYearly',
            render: (text: string, record: CategoryReportAddLevelRecord) => {
              const txt = text === '0' ? DEFAULT_AMOUNT : text;
              if (record.categoryName === '【利润】') {
                return (
                  <Typography.Text title={txt} ellipsis>
                    {txt}
                  </Typography.Text>
                );
              }
              return (
                <Typography.Link
                  onClick={() =>
                    handleToDetail({ record, hasYear: true, needAllId: true })
                  }
                  authId={{
                    authId: authIdsMap.profitList.detail,
                    authType: 'text',
                  }}
                  title={txt}
                  ellipsis
                >
                  {txt}
                </Typography.Link>
              );
            },
          },
        ],
      },
    ] as unknown as BizTableColumnType<DimensionReportAddLevelRecord>[];
  }, [searchData, dimensionData, handleToDetail, dimensionItemNameMap]);

  return {
    staticsType,
    searchColumns,
    columns: [...tableColumns, ...dynamicColumns, ...dynamicCommonColumns],
  };
};
