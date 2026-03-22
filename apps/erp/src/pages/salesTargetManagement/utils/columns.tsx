import {
  CaretDownOutlined,
  CaretRightOutlined,
  ColumnWidth,
  TypographyV2,
  type EditableTableColumnType,
  type FormInstance,
} from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import {
  MONTHS_EN_LIST,
  ONLY_MONTHS_LIST,
  TOTAL_TARGET_MAX,
} from './constants';
import type { StockSaleTargetCreateDetailFormValue } from '../components/targetSettingDetailTable/types';
import { ShopSelect } from '../components/targetSettingDetailTable/components/shopSelect/ShopSelect';
import GoodSelect from '../components/targetSettingDetailTable/components/goodSelect/GoodSelect';
import { ObjectSelect } from '../components/targetSettingDetailTable/components/objectSelect/ObjectSelect';
import { DepartmentSelect } from '../components/targetSettingDetailTable/components/departmentSelect/DepartmentSelect';
import {
  AssessmentIndexEnumObj,
  type StockSaleTargetCreateParamsFormValue,
  type StockSaleTargetExecuteDetailTable,
} from '../types';
import type { BizTableColumnType } from '@slt/biz-ui';
import { PLACEHOLDER, zeroNumber } from '@slt/utils';
import { isNil } from 'lodash-es';

/** 公共占比配置，默认key为targetRate */
const commonRateColumn = {
  key: 'targetRate',
  width: ColumnWidth.Number,
  title: '占比（%）',
  summaryKeyJoin: false,
  editable: false,
};

/** 创建目标字段 */
const createTargetColumn = (options: {
  title?: string;
  key: string;
  msgTitle?: string;
  customProps?: CommonRecord;
}) => {
  const { title = '目标', key, msgTitle = '目标', customProps } = options;

  return {
    width: ColumnWidth.Number,
    title,
    key,
    summaryKeyJoin: false,
    valueType: 'inputNumber',
    fieldProps: {
      precision: 2,
      min: zeroNumber,
      max: TOTAL_TARGET_MAX,
    },
    formItemProps: {
      validateFirst: true,
      rules: [
        { required: true, message: `请输入${msgTitle}金额` },
        {
          validator: (_: unknown, value: number) => {
            if (toNumber(value) === 0) {
              return Promise.reject(new Error('目标不能为0'));
            }
            return Promise.resolve();
          },
        },
      ],
      validateTrigger: ['onChange', 'onBlur'],
      // style: { width: '100%' },
    },
    ...customProps,
  };
};

/** 创建目标字段（非EditTable） */
const createTargetTableColumn = (options: {
  title?: string;
  key: string;
  customProps?: CommonRecord;
}) => {
  const { title = '目标', key, customProps } = options;

  return {
    width: ColumnWidth.Number,
    title,
    key,
    summaryKeyJoin: false,
    ...customProps,
  };
};

/** 创建完成额度相关字段 */
const createCompleteTableColumns = (options?: { keyName?: string }) => {
  const { keyName } = options || {};
  const finishedValueKey = keyName ? `${keyName}Finished` : 'finished';
  const unfinishedValueKey = keyName ? `${keyName}Unfinished` : 'unfinished';
  const completeRateKey = keyName ? `${keyName}CompleteRate` : 'completeRate';

  return [
    {
      width: ColumnWidth.Number,
      title: '完成额',
      key: finishedValueKey,
      summaryKeyJoin: false,
    },
    {
      width: ColumnWidth.Number,
      title: '差额',
      key: unfinishedValueKey,
      summaryKeyJoin: false,
    },
    {
      width: ColumnWidth.Number,
      title: '完成率（%）',
      summaryKeyJoin: false,
      key: completeRateKey,
    },
  ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
};

/** 月份配置生成函数 */
const createMonthColumn = (
  monthName: string,
  monthKey: string,
  assessIndex?: number,
) => {
  return {
    title: monthName,
    key: monthKey,
    summaryKeyJoin: false,
    children: [
      createTargetColumn({
        key: `${monthKey}TargetValue`,
        msgTitle: `${monthName}目标`,
        customProps: {
          valueType:
            assessIndex === AssessmentIndexEnumObj.销售数量
              ? 'inputNumberInt'
              : 'inputNumber',
        },
      }),
      {
        ...commonRateColumn,
        key: `${monthKey}TargetRate`,
      },
    ],
  } as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>;
};

/** 月份配置生成函数(非EditTable) */
const createMonthTableColumn = (monthName: string, monthKey: string) =>
  ({
    title: monthName,
    key: monthKey,
    summaryKeyJoin: false,
    children: [
      createTargetTableColumn({
        key: `${monthKey}TargetValue`,
      }),
      {
        ...commonRateColumn,
        key: `${monthKey}TargetRate`,
      },
      ...createCompleteTableColumns({ keyName: monthKey }),
    ],
  }) as BizTableColumnType<StockSaleTargetExecuteDetailTable>;

/** ---------------------------------------------不分解目标的情况下，年、季度、月都是一样的--------------------------------------------- */
/** -------------------------------考核维度：按部门------------------------------- */
export const getDepartmentWithoutSplitColumns = (options: {
  isExecute: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { isExecute, assessIndex, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '部门',
        key: 'deptName',
      },
      createTargetTableColumn({
        key: 'targetValue',
      }),
      commonRateColumn,
      ...createCompleteTableColumns(),
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      title: '部门',
      key: 'deptId',
      width: 400,
      formItemProps: {
        rules: [{ required: true, message: '请选择部门' }],
        validateTrigger: ['onChange', 'onBlur'],
      },
      renderFormItem: (record) => (
        <DepartmentSelect record={record} form={form} />
      ),
    },
    createTargetColumn({
      key: 'targetValue',
      customProps: {
        width: 400,
        valueType:
          assessIndex === AssessmentIndexEnumObj.销售数量
            ? 'inputNumberInt'
            : 'inputNumber',
      },
    }),
    {
      ...commonRateColumn,
      width: 400,
    },
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};
/** -------------------------------考核维度：按店铺------------------------------- */
export const getShopWithoutSplitColumns = (options: {
  isExecute: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { isExecute, assessIndex, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '店铺',
        key: 'shopName',
      },
      createTargetTableColumn({
        key: 'targetValue',
      }),
      commonRateColumn,
      ...createCompleteTableColumns(),
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 400,
      title: '店铺',
      key: 'shopId',
      formItemProps: {
        rules: [{ required: true, message: '请选择店铺' }],
        validateTrigger: ['onChange', 'onBlur'],
      },
      renderFormItem: (record) => <ShopSelect record={record} form={form} />,
    },
    createTargetColumn({
      key: 'targetValue',
      customProps: {
        width: 400,
        valueType:
          assessIndex === AssessmentIndexEnumObj.销售数量
            ? 'inputNumberInt'
            : 'inputNumber',
      },
    }),
    {
      ...commonRateColumn,
      width: 400,
    },
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};

/** -------------------------------考核维度：按商品------------------------------- */
export const getGoodsWithoutSplitColumns = (options: {
  isExecute: boolean;
  assessIndex?: number;
  isView: boolean;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { isExecute, assessIndex, isView, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '商品',
        key: 'goodsName',
      },
      {
        width: ColumnWidth.BillNo,
        title: '商品编码',
        key: 'spuNo',
      },
      createTargetTableColumn({
        key: 'targetValue',
      }),
      commonRateColumn,
      ...createCompleteTableColumns(),
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 400,
      title: '商品',
      key: 'goodsId',
      formItemProps: {
        rules: [{ required: true, message: '请选择商品' }],
      },
      renderFormItem: (record) => (
        <GoodSelect isView={isView} record={record} form={form} />
      ),
    },
    createTargetColumn({
      key: 'targetValue',
      customProps: {
        width: 400,
        valueType:
          assessIndex === AssessmentIndexEnumObj.销售数量
            ? 'inputNumberInt'
            : 'inputNumber',
      },
    }),
    {
      ...commonRateColumn,
      width: 400,
    },
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};

/** ---------------------------------------------分解目标的情况下，年、季度、月都是一样的--------------------------------------------- */
/** -------------------------------分解到部门（只有考核维度按公司时才有）------------------------------------- */
export const getDepartmentWithSplitColumns = getDepartmentWithoutSplitColumns;
/** -------------------------------分解到店铺（只有考核维度按公司、部门时才有）------------------------------- */
/** -----------------考核维度：按公司----------------- */
export const getShopWithSplitColumnsByCompany = getShopWithoutSplitColumns;
/** -----------------考核维度：按部门----------------- */
/** 注意：按部门+分解到店铺，需要对数据做处理，objectId需要转为后端需要的字段*/
export const getShopWithSplitColumnsByDepartment = (options: {
  onExpand?:
    | ((record: StockSaleTargetCreateDetailFormValue) => void)
    | ((record: StockSaleTargetExecuteDetailTable) => void);
  expandedRowKeys?: string[];
  isExecute: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { onExpand, expandedRowKeys, isExecute, assessIndex, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '部门',
        // NOTE：因为导出对名称有要求，所以不能直接使用objectName
        key: 'deptName',
        render: (_: string, record: StockSaleTargetExecuteDetailTable) => {
          const { objectName } = record;
          const text = objectName || PLACEHOLDER;
          if (!record.children) {
            return (
              <TypographyV2.Text className="ml-base" title={text} ellipsis>
                {text}
              </TypographyV2.Text>
            );
          }
          return (
            <div
              onClick={() =>
                (
                  onExpand as (
                    record: StockSaleTargetExecuteDetailTable,
                  ) => void
                )?.(record)
              }
              style={{
                cursor: 'pointer',
              }}
            >
              {expandedRowKeys?.includes(record.id) ? (
                <CaretDownOutlined />
              ) : (
                <CaretRightOutlined />
              )}
              <TypographyV2.Text ellipsis title={text} className="ml-xxs">
                {text}
              </TypographyV2.Text>
            </div>
          );
        },
      },
      createTargetTableColumn({
        key: 'targetValue',
      }),
      commonRateColumn,
      ...createCompleteTableColumns(),
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 400,
      title: (
        <TypographyV2.Text className="label-require">对象</TypographyV2.Text>
      ),
      key: 'objectId',
      editable: true,
      formItemProps: {
        rulesWithRecord: (record) => {
          if ('deptId' in record) {
            return [{ required: true, message: '请选择部门' }];
          }
          return [{ required: true, message: '请选择店铺' }];
        },
      },
      renderFormItem: (record) => {
        return (
          <ObjectSelect
            record={record}
            onExpand={
              onExpand as (record: StockSaleTargetCreateDetailFormValue) => void
            }
            expandedRowKeys={expandedRowKeys}
            form={form}
          />
        );
      },
    },
    createTargetColumn({
      key: 'targetValue',
      customProps: {
        width: 400,
        valueType:
          assessIndex === AssessmentIndexEnumObj.销售数量
            ? 'inputNumberInt'
            : 'inputNumber',
      },
    }),
    {
      ...commonRateColumn,
      width: 400,
    },
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};

/** ---------------------------------------分解到月的情况（只有考核时间方式按年时才有）----------------------------------------- */
/** -------------------------------只分解到月------------------------------------ */
const getCommonMonthWithSplitColumns = (
  assessIndex?: number,
): EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[] => {
  return [
    {
      title: '全年',
      key: 'yearTarget',
      summaryKeyJoin: false,
      fixed: true,
      children: [
        createTargetColumn({
          key: 'yearTargetValue',
          msgTitle: '全年目标',
          customProps: {
            valueType:
              assessIndex === AssessmentIndexEnumObj.销售数量
                ? 'inputNumberInt'
                : 'inputNumber',
          },
        }),
        {
          ...commonRateColumn,
          key: 'yearTargetRate',
        },
        {
          width: ColumnWidth.Number,
          title: '待分配额',
          key: 'yearAwaitDistributionAmount',
          editable: false,
        },
      ],
    },
    ...ONLY_MONTHS_LIST.map((monthName, index) => {
      return createMonthColumn(monthName, MONTHS_EN_LIST[index], assessIndex);
    }),
  ];
};

/** -------------------------------只分解到月（非EditTable）------------------------------------ */
const commonMonthWithSplitTableColumns: BizTableColumnType<StockSaleTargetExecuteDetailTable>[] =
  [
    {
      title: '全年',
      key: 'year',
      summaryKeyJoin: false,
      children: [
        createTargetTableColumn({
          key: 'targetValue',
          customProps: {
            render: (_: string, record: StockSaleTargetExecuteDetailTable) => {
              const { yearTargetValue } = record;
              if (isNil(yearTargetValue)) {
                return PLACEHOLDER;
              }
              return yearTargetValue;
            },
          },
        }),
        {
          ...commonRateColumn,
          key: 'targetRate',
          render: (_: string, record: StockSaleTargetExecuteDetailTable) => {
            const { yearTargetRate } = record;
            if (isNil(yearTargetRate)) {
              return PLACEHOLDER;
            }
            return yearTargetRate;
          },
        },
        ...createCompleteTableColumns(),
      ],
    },
    ...ONLY_MONTHS_LIST.map((monthName, index) => {
      return createMonthTableColumn(monthName, MONTHS_EN_LIST[index]);
    }),
  ];

/** -----------------考核维度：按公司----------------- */
export const getMonthWithSplitColumnsByCompany = (options: {
  isExecute: boolean;
  assessIndex?: number;
}) => {
  const { isExecute, assessIndex } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '月份',
        key: 'month',
      },
      createTargetTableColumn({
        key: 'targetValue',
        title: '月度目标',
      }),
      commonRateColumn,
      ...createCompleteTableColumns(),
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 400,
      title: '月份',
      key: 'month',
      editable: false,
    },
    createTargetColumn({
      key: 'targetValue',
      title: '月度目标',
      msgTitle: '月度目标',
      customProps: {
        width: 400,
        valueType:
          assessIndex === AssessmentIndexEnumObj.销售数量
            ? 'inputNumberInt'
            : 'inputNumber',
        editable: (record: StockSaleTargetCreateDetailFormValue) => {
          if (record.month?.includes('小计')) {
            return false;
          }
          return true;
        },
      },
    }),
    {
      ...commonRateColumn,
      width: 400,
    },
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};

/** -----------------考核维度：按部门----------------- */
export const getMonthWithSplitColumnsByDepartment = (options: {
  isExecute: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { isExecute, assessIndex, form } = options;
  if (isExecute) {
    return [
      {
        title: '部门',
        key: 'deptName',
        width: ColumnWidth.Action,
      },
      ...commonMonthWithSplitTableColumns,
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      title: '部门',
      key: 'deptId',
      width: 260,
      fixed: true,
      formItemProps: {
        rules: [{ required: true, message: '请选择部门' }],
        validateTrigger: ['onChange', 'onBlur'],
      },
      renderFormItem: (record) => (
        <DepartmentSelect record={record} form={form} />
      ),
    },
    ...getCommonMonthWithSplitColumns(assessIndex),
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};
/** -----------------考核维度：按店铺----------------- */
export const getMonthWithSplitColumnsByShop = (options: {
  isExecute: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { isExecute, assessIndex, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '店铺',
        key: 'shopName',
      },
      ...commonMonthWithSplitTableColumns,
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 260,
      title: '店铺',
      key: 'shopId',
      fixed: true,
      formItemProps: {
        rules: [{ required: true, message: '请选择店铺' }],
        validateTrigger: ['onChange', 'onBlur'],
      },
      renderFormItem: (record) => <ShopSelect record={record} form={form} />,
    },
    ...getCommonMonthWithSplitColumns(assessIndex),
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};

/** -----------------考核维度：按商品----------------- */
export const getMonthWithSplitColumnsByGoods = (options: {
  isExecute: boolean;
  assessIndex?: number;
  isView: boolean;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { isExecute, assessIndex, isView, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '商品',
        key: 'goodsName',
      },
      {
        width: ColumnWidth.BillNo,
        title: '商品编码',
        key: 'spuNo',
      },
      ...commonMonthWithSplitTableColumns,
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 260,
      title: '商品',
      key: 'goodsId',
      editable: true,
      fixed: true,
      formItemProps: {
        rules: [{ required: true, message: '请选择商品' }],
      },
      renderFormItem: (record) => (
        <GoodSelect isView={isView} record={record} form={form} />
      ),
    },
    ...getCommonMonthWithSplitColumns(assessIndex),
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};
/** -------------------------------分解到部门（只有考核维度按公司时才有）------------------------------------ */
/** -----------------考核维度：按公司----------------- */
export const getMonthWithSplitToDepartmentColumnsByCompany =
  getMonthWithSplitColumnsByDepartment;
/** -------------------------------分解到店铺（只有考核维度按公司、部门时才有）------------------------------ */
/** -----------------考核维度：按公司----------------- */
export const getMonthWithSplitToShopColumnsByCompany =
  getMonthWithSplitColumnsByShop;
/** -----------------考核维度：按部门----------------- */
/** 注意：按部门+分解到店铺，需要对数据做处理，objectId需要转为后端需要的字段*/
export const getMonthWithSplitToShopColumnsByDepartment = (options: {
  onExpand?:
    | ((record: StockSaleTargetCreateDetailFormValue) => void)
    | ((record: StockSaleTargetExecuteDetailTable) => void);
  expandedRowKeys?: string[];
  isExecute?: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { onExpand, expandedRowKeys, isExecute, assessIndex, form } = options;
  if (isExecute) {
    return [
      {
        width: ColumnWidth.Action,
        title: '部门',
        // NOTE：因为导出对名称有要求，所以不能直接使用objectName
        key: 'deptName',
        render: (_: string, record: StockSaleTargetExecuteDetailTable) => {
          const { objectName } = record;
          const text = objectName || PLACEHOLDER;
          if (!record.children) {
            return (
              <TypographyV2.Text className="ml-base" title={text} ellipsis>
                {text}
              </TypographyV2.Text>
            );
          }
          return (
            <div
              onClick={() =>
                (
                  onExpand as (
                    record: StockSaleTargetExecuteDetailTable,
                  ) => void
                )?.(record)
              }
              style={{
                cursor: 'pointer',
              }}
            >
              {expandedRowKeys?.includes(record.id) ? (
                <CaretDownOutlined />
              ) : (
                <CaretRightOutlined />
              )}
              <TypographyV2.Text ellipsis title={text} className="ml-xxs">
                {text}
              </TypographyV2.Text>
            </div>
          );
        },
      },
      ...commonMonthWithSplitTableColumns,
    ] as BizTableColumnType<StockSaleTargetExecuteDetailTable>[];
  }
  return [
    {
      width: 260,
      title: (
        <TypographyV2.Text className="label-require">对象</TypographyV2.Text>
      ),
      key: 'objectId',
      fixed: true,
      formItemProps: {
        rulesWithRecord: (record) => {
          if ('deptId' in record) {
            return [{ required: true, message: '请选择部门' }];
          }
          return [{ required: true, message: '请选择店铺' }];
        },
      },
      renderFormItem: (record) => {
        return (
          <ObjectSelect
            record={record}
            form={form}
            onExpand={
              onExpand as (record: StockSaleTargetCreateDetailFormValue) => void
            }
            expandedRowKeys={expandedRowKeys}
          />
        );
      },
    },
    ...getCommonMonthWithSplitColumns(assessIndex),
  ] as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
};
