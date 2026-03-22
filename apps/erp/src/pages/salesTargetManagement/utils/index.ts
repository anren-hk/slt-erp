import type { FormInstance, IOption, TagProps } from '@slt/base-ui';
import {
  AssessmentDimensionEnumObj,
  AssessmentIndexEnumObj,
  AssessmentTimeMethodEnumObj,
  ExecuteStatusEnumObj,
  type StockSaleTargetCreateParamsFormValue,
  type StockSaleTargetExecuteDetailTable,
  type StockSaleTargetExecuteInfo,
} from '../types';
import {
  getDepartmentWithoutSplitColumns,
  getDepartmentWithSplitColumns,
  getGoodsWithoutSplitColumns,
  getMonthWithSplitColumnsByCompany,
  getMonthWithSplitColumnsByDepartment,
  getMonthWithSplitColumnsByGoods,
  getMonthWithSplitColumnsByShop,
  getMonthWithSplitToDepartmentColumnsByCompany,
  getMonthWithSplitToShopColumnsByCompany,
  getMonthWithSplitToShopColumnsByDepartment,
  getShopWithoutSplitColumns,
  getShopWithSplitColumnsByCompany,
  getShopWithSplitColumnsByDepartment,
} from './columns';
import { v4 as uuidv4 } from 'uuid';
import { MONTHS_EN_LIST, MONTHS_LIST, QUARTER_INDEX } from './constants';
import type { StockSaleTargetCreateDetailFormValue } from '../components/targetSettingDetailTable/types';
import { cloneDeep, isNil } from 'lodash-es';
import {
  getQuarterlyTotalData,
  getRate,
  getRecordDataRate,
  handleGetDetailListRate,
  handleGetDetailListRateByDeptSplitShop,
} from '../components/targetSettingDetailTable/utils';
import {
  formatToQuarter,
  quarterToDate,
  zeroNumber,
  type CommonSelectEnumString,
} from '@slt/utils';
import type {
  BasicShopSearchInputDTO,
  StockSaleTargetCreateDetailVO,
  StockSaleTargetCreateParams,
  StockSaleTargetDetailQueryVO,
  StockSaleTargetExecuteDetailVO,
  StockSaleTargetExecuteQueryVO,
} from '@slt/services';
import { defaultDateFormat, retainNumberTwoDecimal } from '@slt/base-utils';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

/** 根据执行状态，获取对应的名称 */
export const getExecuteStatusName = (status?: number) => {
  switch (status) {
    case ExecuteStatusEnumObj.未开始:
      return '未开始';
    case ExecuteStatusEnumObj.执行中:
      return '执行中';
    case ExecuteStatusEnumObj.已结束:
      return '已结束';
    case ExecuteStatusEnumObj.已终止:
      return '已终止';
    default:
      return '';
  }
};

/** 根据考核维度，获取对应的名称 */
export const getAssessmentDimensionName = (assessDimension?: number) => {
  switch (assessDimension) {
    case AssessmentDimensionEnumObj.公司:
      return '公司';
    case AssessmentDimensionEnumObj.部门:
      return '部门';
    case AssessmentDimensionEnumObj.店铺:
      return '店铺';
    case AssessmentDimensionEnumObj.商品:
      return '商品';
    default:
      return '';
  }
};
/** 根据考核时间方式，获取对应的名称 */
export const getAssessTypeName = (assessType?: number) => {
  switch (assessType) {
    case AssessmentTimeMethodEnumObj.按年:
      return '按年';
    case AssessmentTimeMethodEnumObj.按季:
      return '按季';
    case AssessmentTimeMethodEnumObj.按月:
      return '按月';
    default:
      return '';
  }
};
/** 根据考核指标，获取对应的名称 */
export const getAssessIndexName = (assessIndex?: number) => {
  switch (assessIndex) {
    case AssessmentIndexEnumObj.销售额:
      return '销售额';
    case AssessmentIndexEnumObj.销售数量:
      return '销售数量';
    default:
      return '';
  }
};

/** 获取任务状态的tag颜色 */
export const getExecuteStatusTagColor = (
  status?: number,
): { text: string; tagColor: TagProps['color'] } | undefined => {
  if (!status) {
    return;
  }
  switch (status) {
    case ExecuteStatusEnumObj.未开始:
      return { text: '未开始', tagColor: 'orange' };
    case ExecuteStatusEnumObj.执行中:
      return { text: '执行中', tagColor: 'green' };
    case ExecuteStatusEnumObj.已结束:
      return { text: '已结束', tagColor: 'magenta' };
    case ExecuteStatusEnumObj.已终止:
      return { text: '已终止', tagColor: 'red' };
    default:
      return;
  }
};

/**
 * @Desc: 获取目标分配情况的tag颜色
 * @param {totalTarget} 总目标
 * @param {detailTotalTarget} 详情表格合计目标
 */
export const getTargetDistributionTagColor = (
  totalTarget: number,
  detailTotalTarget: number,
): TagProps['color'] => {
  if (totalTarget === detailTotalTarget) {
    return 'green';
  }
  if (detailTotalTarget < totalTarget) {
    return 'orange';
  }
  if (detailTotalTarget > totalTarget) {
    return 'red';
  }
  return 'green';
};

const getTypeNameByMethod = (method?: number) => {
  switch (method) {
    case AssessmentTimeMethodEnumObj.按年:
      return '年度';
    case AssessmentTimeMethodEnumObj.按季:
      return '季度';
    case AssessmentTimeMethodEnumObj.按月:
      return '月度';
    default:
      return;
  }
};

const getDimensionNameByDimension = (dimension?: number) => {
  switch (dimension) {
    case AssessmentDimensionEnumObj.公司:
      return '公司';
    case AssessmentDimensionEnumObj.部门:
      return '部门';
    case AssessmentDimensionEnumObj.店铺:
      return '店铺';
    case AssessmentDimensionEnumObj.商品:
      return '商品';
    default:
      return;
  }
};

/** 获取销售目标金额输入框的label名称 */
export const getTargetAmountLabelNames = (options: {
  assessType?: number;
  assessDimension?: number;
}) => {
  const { assessType, assessDimension } = options;
  const typeName = getTypeNameByMethod(assessType);
  const dimensionName = getDimensionNameByDimension(assessDimension);
  return { typeName, dimensionName };
};

interface ColumnsByTypeSelectOptions {
  /** 考核指标 */
  assessIndex?: number;
  /** 考核维度 */
  assessDimension?: number;
  /** 是否分解到部门 */
  isSplitToDepartment?: boolean;
  /** 是否分解到店铺 */
  isSplitToStore?: boolean;
  /** 是否分解到月 */
  isSplitToMonth?: boolean;
  expandedRowKeys?: string[];
  /** 是否是目标执行情况页面 */
  isExecute?: boolean;
  isView?: boolean;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  onExpand?:
    | ((record: StockSaleTargetCreateDetailFormValue) => void)
    | ((record: StockSaleTargetExecuteDetailTable) => void);
}

/** 不分解目标时，根据不同考核维度获取对应的columns */
export const getColumnsByDimensionWithoutSplit = (options: {
  assessIndex?: number;
  dimension?: number;
  isExecute: boolean;
  isView: boolean;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
}) => {
  const { dimension, isExecute, assessIndex, isView, form } = options;
  if (!dimension) {
    return [];
  }
  switch (dimension) {
    case AssessmentDimensionEnumObj.公司:
      // 不分解目标时，公司维度下，不需要表格，只展示销售总目标
      return [];
    case AssessmentDimensionEnumObj.部门:
      return getDepartmentWithoutSplitColumns({ isExecute, assessIndex, form });
    case AssessmentDimensionEnumObj.店铺:
      return getShopWithoutSplitColumns({ isExecute, assessIndex, form });
    case AssessmentDimensionEnumObj.商品:
      return getGoodsWithoutSplitColumns({
        isExecute,
        assessIndex,
        isView,
        form,
      });
    default:
      return [];
  }
};

/** 处理分解到月，同时分解到部分或店铺，根据不同考核维度获取对应的columns  */
export const getColumnsByDimensionWithSplitToMonthWithOther = (options: {
  /** 考核维度 */
  assessDimension?: number;
  /** 是否分解到部门 */
  isSplitToDepartment?: boolean;
  /** 是否分解到店铺 */
  isSplitToStore?: boolean;
  expandedRowKeys?: string[];
  isExecute: boolean;
  assessIndex?: number;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  onExpand?:
    | ((record: StockSaleTargetCreateDetailFormValue) => void)
    | ((record: StockSaleTargetExecuteDetailTable) => void);
}) => {
  const {
    assessDimension,
    isSplitToDepartment,
    isSplitToStore,
    expandedRowKeys,
    isExecute = false,
    assessIndex,
    form,
    onExpand,
  } = options;
  if (isSplitToDepartment) {
    // 分解到部门（只有考核维度按公司时才有）
    return getMonthWithSplitToDepartmentColumnsByCompany({
      isExecute,
      assessIndex,
      form,
    });
  }
  if (!isSplitToStore) {
    return [];
  }
  // 分解到店铺（只有考核维度按公司、部门时才有）
  if (assessDimension === AssessmentDimensionEnumObj.公司) {
    return getMonthWithSplitToShopColumnsByCompany({
      isExecute,
      assessIndex,
      form,
    });
  }
  if (assessDimension === AssessmentDimensionEnumObj.部门) {
    return getMonthWithSplitToShopColumnsByDepartment({
      expandedRowKeys,
      isExecute,
      assessIndex,
      form,
      onExpand,
    });
  }
  return [];
};

/** 处理分解到月时，根据不同考核维度获取对应的columns  */
export const getColumnsByDimensionWithSplitToMonth = (options: {
  /** 考核维度 */
  assessDimension?: number;
  /** 是否分解到部门 */
  isSplitToDepartment?: boolean;
  /** 是否分解到店铺 */
  isSplitToStore?: boolean;
  expandedRowKeys?: string[];
  isExecute: boolean;
  assessIndex?: number;
  isView: boolean;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  onExpand?:
    | ((record: StockSaleTargetCreateDetailFormValue) => void)
    | ((record: StockSaleTargetExecuteDetailTable) => void);
}) => {
  const {
    assessDimension,
    isSplitToDepartment,
    isSplitToStore,
    isExecute = false,
    isView,
    assessIndex,
    form,
  } = options;
  if (isSplitToDepartment || isSplitToStore) {
    // 处理分解到部门、店铺的情况
    return getColumnsByDimensionWithSplitToMonthWithOther(options);
  }
  // 只是分解到月
  switch (assessDimension) {
    case AssessmentDimensionEnumObj.公司:
      return getMonthWithSplitColumnsByCompany({
        isExecute,
        assessIndex,
      });
    case AssessmentDimensionEnumObj.部门:
      return getMonthWithSplitColumnsByDepartment({
        isExecute,
        assessIndex,
        form,
      });
    case AssessmentDimensionEnumObj.店铺:
      return getMonthWithSplitColumnsByShop({ isExecute, assessIndex, form });
    case AssessmentDimensionEnumObj.商品:
      return getMonthWithSplitColumnsByGoods({
        isExecute,
        assessIndex,
        isView,
        form,
      });
    default:
      return [];
  }
};
/** 分解目标时，根据不同考核维度获取对应的columns  */
export const getColumnsByDimensionWithSplit = (
  options: ColumnsByTypeSelectOptions,
) => {
  const {
    assessIndex,
    assessDimension,
    isSplitToDepartment,
    isSplitToStore,
    isSplitToMonth,
    expandedRowKeys,
    isExecute = false,
    isView = false,
    form,
    onExpand,
  } = options;
  if (isSplitToMonth) {
    // 单独处理分解到月的情况，里面需要处理分解到部门、店铺的情况
    return getColumnsByDimensionWithSplitToMonth({
      assessDimension,
      isSplitToDepartment,
      isSplitToStore,
      expandedRowKeys,
      isExecute,
      assessIndex,
      isView,
      form,
      onExpand,
    });
  }
  // 处理分解到部门（只有考核维度按公司时才有）
  if (isSplitToDepartment) {
    return getDepartmentWithSplitColumns({ isExecute, assessIndex, form });
  }
  // 处理分解到店铺（只有考核维度按公司、部门时才有）
  if (isSplitToStore) {
    if (assessDimension === AssessmentDimensionEnumObj.公司) {
      return getShopWithSplitColumnsByCompany({ isExecute, assessIndex, form });
    }
    if (assessDimension === AssessmentDimensionEnumObj.部门) {
      return getShopWithSplitColumnsByDepartment({
        onExpand,
        expandedRowKeys,
        isExecute,
        assessIndex,
        form,
      });
    }
    return [];
  }
  return [];
};

/** 根据不同类型，获取对应的columns */
export const getColumnsByTypeSelect = (options: ColumnsByTypeSelectOptions) => {
  const {
    assessIndex = AssessmentIndexEnumObj.销售额,
    assessDimension,
    isSplitToDepartment,
    isSplitToStore,
    isSplitToMonth,
    isExecute = false,
    isView = false,
    form,
  } = options;
  if (isSplitToDepartment || isSplitToStore || isSplitToMonth) {
    // 处理分解目标时
    return getColumnsByDimensionWithSplit(options);
  }

  // 不分解目标时，不需要区分考核时间方式
  return getColumnsByDimensionWithoutSplit({
    dimension: assessDimension,
    isExecute,
    assessIndex,
    isView,
    form,
  });
};

/** ----------------------------------------------处理详情表格默认数据的获取---------------------------------------------- */
/** 公司维度分解目标 */
const getDefaultDataWithSplitByCompany = (options: {
  isSplitToDepartment?: boolean;
  isSplitToStore?: boolean;
  isSplitToMonth?: boolean;
}): StockSaleTargetCreateDetailFormValue[] => {
  const { isSplitToDepartment, isSplitToStore, isSplitToMonth } = options;
  if (!isSplitToDepartment && !isSplitToStore && isSplitToMonth) {
    return MONTHS_LIST.map((month) => ({
      uid: uuidv4(),
      month,
    }));
  }
  if (isSplitToDepartment) {
    return [{ uid: uuidv4(), deptId: undefined }];
  }
  if (isSplitToStore) {
    return [{ uid: uuidv4(), shopId: undefined }];
  }
  return [];
};

/** 部门维度分解目标 */
const getDefaultDataWithSplitByDepartment = (options: {
  isSplitToStore?: boolean;
}): StockSaleTargetCreateDetailFormValue[] => {
  const { isSplitToStore } = options;
  if (isSplitToStore) {
    return [
      {
        uid: uuidv4(),
        objectId: undefined,
        deptId: undefined,
        children: [{ uid: uuidv4(), shopId: undefined, objectId: undefined }],
      },
    ];
  }
  return [{ uid: uuidv4(), deptId: undefined }];
};

/** 分解目标时，根据不同考核维度获取对应的默认数据  */
export const getDefaultDataWithSplit = (
  options: ColumnsByTypeSelectOptions,
): StockSaleTargetCreateDetailFormValue[] => {
  const {
    assessDimension,
    isSplitToDepartment,
    isSplitToStore,
    isSplitToMonth,
  } = options;

  switch (assessDimension) {
    case AssessmentDimensionEnumObj.公司:
      return getDefaultDataWithSplitByCompany({
        isSplitToDepartment,
        isSplitToStore,
        isSplitToMonth,
      });
    case AssessmentDimensionEnumObj.部门:
      return getDefaultDataWithSplitByDepartment({ isSplitToStore });
    case AssessmentDimensionEnumObj.店铺:
      return [{ uid: uuidv4(), shopId: undefined }];
    case AssessmentDimensionEnumObj.商品:
      return [{ uid: uuidv4(), goodsId: undefined }];
    default:
      return [];
  }
};
/** 根据不同类型，获取对应的默认数据 */
export const getDefaultDataByTypeSelect = (
  options: ColumnsByTypeSelectOptions,
) => {
  const {
    assessDimension,
    isSplitToDepartment,
    isSplitToStore,
    isSplitToMonth,
  } = options;
  if (isSplitToDepartment || isSplitToStore || isSplitToMonth) {
    // 处理分解目标时
    return getDefaultDataWithSplit(options);
  }

  // 不分解目标时，不需要区分考核时间方式
  return getDefaultDataByDimensionWithoutSplit(assessDimension);
};

/** 不分解目标时，默认数据只需要一条含uid的数据即可 */
export const getDefaultDataByDimensionWithoutSplit = (
  dimension?: number,
): StockSaleTargetCreateDetailFormValue[] => {
  if (!dimension) {
    return [];
  }
  switch (dimension) {
    case AssessmentDimensionEnumObj.公司:
      // 不分解目标时，公司维度下，不需要表格，只展示销售总目标
      return [];
    case AssessmentDimensionEnumObj.部门:
      return [{ uid: uuidv4(), deptId: undefined }];
    case AssessmentDimensionEnumObj.店铺:
      return [{ uid: uuidv4(), shopId: undefined }];
    case AssessmentDimensionEnumObj.商品:
      return [{ uid: uuidv4(), goodsId: undefined }];
    default:
      return [];
  }
};

/** 根据record获取处理分解到月的changed */
export const getChangedBySplitMonth = (
  record: StockSaleTargetCreateDetailFormValue,
  yearTargetValue: number,
) => {
  const newRecord = cloneDeep(record);
  // 循环生成monthTargetKey
  MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
    const targetKey =
      `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue;
    const rateKey =
      `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
    const monthTargetValue = newRecord[targetKey] as number | undefined;
    if (monthTargetValue) {
      (newRecord[rateKey] as number) = getRate(
        monthTargetValue,
        yearTargetValue,
      );
    }
  });
  return newRecord;
};

/** 处理部门分解到月，根据总目标重新计算详情的占比 */
export const getDeptAndShopNewDetailByTotalTarget = (options: {
  dataSource: StockSaleTargetCreateDetailFormValue[];
  totalTargetValue: number;
}) => {
  const { dataSource, totalTargetValue } = options;
  const newDetailList = dataSource.map((item) => {
    if ('yearTargetValue' in item) {
      return {
        ...item,
        children: handleGetDetailListRate({
          dataSource: item.children ?? [],
          totalTargetValue: item.yearTargetValue ?? zeroNumber,
        }),
      };
    }
    return {
      ...item,
      children: handleGetDetailListRate({
        dataSource: item.children ?? [],
        totalTargetValue: item.targetValue ?? zeroNumber,
      }),
    };
  });
  return handleGetDetailListRate({
    dataSource: newDetailList,
    totalTargetValue: totalTargetValue ?? zeroNumber,
  });
};

export const getNewDetailListByTotalTarget = (options: {
  detailList: StockSaleTargetCreateDetailFormValue[];
  totalTarget: number;
  isCompanyAndDecomposeMonth?: boolean;
  isDepartmentAndDecomposeShop?: boolean;
}) => {
  const {
    detailList,
    totalTarget,
    isCompanyAndDecomposeMonth,
    isDepartmentAndDecomposeShop,
  } = options;
  const dataList = cloneDeep(detailList);

  const newDetailList = dataList?.map((record) => {
    if ('yearTargetValue' in record) {
      if (isNil(record?.yearTargetValue)) {
        return record;
      }

      const changed = {
        yearTargetValue: record.yearTargetValue,
      };
      // 处理输入目标金额
      const newYearRecord = getRecordDataRate({
        record,
        changed,
        totalTargetValue: totalTarget ?? zeroNumber,
        isDepartmentAndDecomposeShop: !!isDepartmentAndDecomposeShop,
      });
      // 处理分解到月的情况
      const newRecord = getChangedBySplitMonth(
        newYearRecord,
        newYearRecord?.yearTargetValue ?? zeroNumber,
      );
      return newRecord;
    }
    if (isNil(record?.targetValue)) {
      return record;
    }

    const changed = {
      targetValue: record.targetValue,
    };
    // 处理输入目标金额
    const newRecord = getRecordDataRate({
      record,
      changed,
      totalTargetValue: totalTarget ?? zeroNumber,
      isDepartmentAndDecomposeShop: !!isDepartmentAndDecomposeShop,
    });
    return newRecord;
  });

  // const newRecord = newDetailList[0];
  // 改动的是否是部门下面的店铺
  // const isDeptShop = isDepartmentAndDecomposeShop && 'shopId' in newRecord;
  // 如果detailList的目标合计值等于总目标值（并且每一项都有值），需要重新计算所有数据的占比和处理尾差
  const newFormatData = isDepartmentAndDecomposeShop
    ? getDeptAndShopNewDetailByTotalTarget({
        dataSource: newDetailList,
        totalTargetValue: totalTarget ?? zeroNumber,
      })
    : handleGetDetailListRate({
        dataSource: newDetailList,
        totalTargetValue: totalTarget ?? zeroNumber,
      });

  // 如果公司+只分解到月，则计算季度总目标
  return isCompanyAndDecomposeMonth
    ? getQuarterlyTotalData(newFormatData)
    : newFormatData;
};

/** 给销售目标详情月份数据添加小计行数据 */
export const getAddQuarterlyTotalData = (
  data: StockSaleTargetCreateDetailFormValue[],
) => {
  // 添加q1、q2、q3、q4小计行数据
  // 在第4、7、10、13个元素位置添加
  const newData = cloneDeep(data);
  QUARTER_INDEX.forEach((valueIndex) => {
    newData.splice(valueIndex, 0, {
      uid: uuidv4(),
      month: MONTHS_LIST[valueIndex],
      targetValue: zeroNumber,
      targetRate: zeroNumber,
    });
  });
  return newData;
};

/** 给目标执行情况月份数据添加小计行数据 */
export const getExecutionAddQuarterlyTotalData = (
  data: StockSaleTargetExecuteDetailTable[],
) => {
  // 添加q1、q2、q3、q4小计行数据
  // 在第4、7、10、13个元素位置添加
  const newData = cloneDeep(data);
  QUARTER_INDEX.forEach((valueIndex) => {
    newData.splice(valueIndex, 0, {
      id: uuidv4(),
      month: MONTHS_LIST[valueIndex],
      targetValue: zeroNumber,
      targetRate: zeroNumber,
    });
  });
  return newData;
};

/** 根据考核时间方式处理考核时间 */
const handleFormatResTimeByAssessType = (
  assessType: number,
  timeRange: string,
) => {
  switch (assessType) {
    case AssessmentTimeMethodEnumObj.按季:
      return dayjs(quarterToDate(timeRange));
    case AssessmentTimeMethodEnumObj.按年:
    case AssessmentTimeMethodEnumObj.按月:
    default:
      return dayjs(timeRange);
  }
};

/** 处理销售目标详情接口返回的数据 */
export const handleFormatResData = (options: {
  data: StockSaleTargetDetailQueryVO;
  isCopy?: boolean;
  /** 需要过滤不在店铺列表中的数据 */
  shopOptions: BasicShopSearchInputDTO[];
  updateDepartmentSelection: (options?: IOption[] | null) => void;
  updateGoodSelection: (options?: CommonSelectEnumString[] | null) => void;
  updateShopSelection: (options?: BasicShopSearchInputDTO[] | null) => void;
}): StockSaleTargetCreateParamsFormValue => {
  const {
    data,
    isCopy = false,
    shopOptions,
    updateDepartmentSelection,
    updateGoodSelection,
    updateShopSelection,
  } = options;
  const {
    pageData,
    decomposeDept,
    decomposeMonth,
    decomposeShop,
    assessDimension,
    totalTarget,
    timeRange,
    ...rest
  } = data;
  const newTimeRange = handleFormatResTimeByAssessType(
    rest.assessType,
    timeRange,
  );
  const { list = [] } = pageData || {};
  // 是否是公司+分解到月
  const isCompanyAndDecomposeMonth = !!(
    assessDimension === AssessmentDimensionEnumObj.公司 &&
    decomposeMonth &&
    !(decomposeDept || decomposeShop)
  );
  // 是否是部门+分解到店铺
  const isDeptAndDecomposeShop = !!(
    assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop
  );
  const newDetailList = handleFormatDetailList({
    data: list,
    isCompanyAndDecomposeMonth,
    isDeptAndDecomposeShop,
    shopOptions,
    isCopy,
    updateDepartmentSelection,
    updateGoodSelection,
    updateShopSelection,
  });
  if (!isCompanyAndDecomposeMonth) {
    const newResData: StockSaleTargetCreateParamsFormValue = {
      ...rest,
      totalTarget: Number(totalTarget ?? zeroNumber),
      assessDimension,
      decomposeDept: Boolean(decomposeDept),
      decomposeMonth: Boolean(decomposeMonth),
      decomposeShop: Boolean(decomposeShop),
      timeRange: newTimeRange,
      detailList: newDetailList,
    };
    if (isCopy) {
      // 需要清除销售目标名称值
      newResData.targetName = '';
    }

    return newResData;
  }

  // 如果是公司+分解到月，则需要添加小计行数据
  const newDetailListWithTotal = getQuarterlyTotalData(
    getAddQuarterlyTotalData(newDetailList),
  );

  const newResData: StockSaleTargetCreateParamsFormValue = {
    ...rest,
    totalTarget: Number(totalTarget ?? zeroNumber),
    assessDimension,
    decomposeDept: Boolean(decomposeDept),
    decomposeMonth: Boolean(decomposeMonth),
    decomposeShop: Boolean(decomposeShop),
    timeRange: newTimeRange,
    detailList:
      newDetailListWithTotal as StockSaleTargetCreateDetailFormValue[],
  };

  if (isCopy) {
    // 需要清除销售目标名称值
    newResData.targetName = '';
  }

  return newResData;
};

/** 处理目标执行情况接口返回的数据 */
export const handleFormatExecutionResData = (
  data: StockSaleTargetExecuteQueryVO,
): StockSaleTargetExecuteInfo => {
  const {
    pageData,
    decomposeDept,
    decomposeMonth,
    decomposeShop,
    assessDimension,
    ...rest
  } = data;
  const { list = [] } = pageData || {};
  // 是否是公司+分解到月
  const isCompanyAndDecomposeMonth = !!(
    assessDimension === AssessmentDimensionEnumObj.公司 &&
    decomposeMonth &&
    !(decomposeDept || decomposeShop)
  );
  // 是否是部门+分解到店铺
  const isDeptAndDecomposeShop = !!(
    assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop
  );
  const newDetailList = handleFormatExecutionDetailList(
    list,
    isCompanyAndDecomposeMonth,
    isDeptAndDecomposeShop,
  );
  if (!isCompanyAndDecomposeMonth) {
    return {
      ...rest,
      assessDimension,
      decomposeDept,
      decomposeMonth,
      decomposeShop,
      detailList: newDetailList,
    };
  }

  // 如果是公司+分解到月，则需要添加小计行数据
  const newDetailListWithTotal = getQuarterlyTotalData(
    getExecutionAddQuarterlyTotalData(newDetailList),
  ) as StockSaleTargetExecuteDetailTable[];

  return {
    ...rest,
    assessDimension,
    decomposeDept,
    decomposeMonth,
    decomposeShop,
    detailList: newDetailListWithTotal,
  };
};

/** 给请求到销售目标详情接口的data数据追击uid */
export const handleFormatDetailList = (options: {
  data: StockSaleTargetCreateDetailVO[] | StockSaleTargetExecuteDetailVO[];
  isCompanyAndDecomposeMonth?: boolean;
  isDeptAndDecomposeShop?: boolean;
  isCopy: boolean;
  /** 需要过滤不在店铺列表中的数据 */
  shopOptions: BasicShopSearchInputDTO[];
  updateDepartmentSelection: (options?: IOption[] | null) => void;
  updateGoodSelection: (options?: CommonSelectEnumString[] | null) => void;
  updateShopSelection: (options?: BasicShopSearchInputDTO[] | null) => void;
}): StockSaleTargetCreateDetailFormValue[] => {
  const {
    data,
    isCopy,
    isCompanyAndDecomposeMonth = false,
    isDeptAndDecomposeShop = false,
    shopOptions,
    updateDepartmentSelection,
    updateGoodSelection,
    updateShopSelection,
  } = options;
  const dataList = cloneDeep(data);
  const newData = dataList.map((item) => {
    const newItem: StockSaleTargetCreateDetailFormValue = { uid: uuidv4() };
    if (item?.uid) {
      newItem.uid = item.uid;
    }

    // 处理部门
    const {
      deptId,
      deptName = '',
      shopId,
      shopName = '',
      goodsId,
      goodsName = '',
      month,
    } = item;
    if (deptId) {
      const deptItem = [{ label: deptName, value: deptId }];
      newItem.deptId = deptItem;
      // 处理目标数据格式
      updateDepartmentSelection(deptItem);
      if (isDeptAndDecomposeShop) {
        if ('month1TargetValue' in item) {
          // 说明是部门分解到店铺和月份
          newItem.yearTargetManualInput = true;
          MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
            const keyName =
              `${monthName}TargetManualInput` as keyof typeof item;
            (item[keyName] as unknown as boolean) = true;
          });
        } else {
          newItem.targetManualInput = true;
        }

        newItem.objectId = deptItem;
      }
    }
    if (shopId) {
      const shopItem = [{ label: shopName, value: shopId, key: shopName }];
      newItem.shopId = shopItem;
      // shopOptions中是否有该店铺
      const isExistShop = !isCopy
        ? true
        : shopOptions.some((shop) => shop.value === shopId);
      if (!isExistShop && isCopy) {
        // 复制的情况下才需要添加需要删除的标记
        newItem.isShopNeedDelete = true;
      }

      updateShopSelection(shopItem as unknown as BasicShopSearchInputDTO[]);
      if (isDeptAndDecomposeShop) {
        newItem.objectId = shopItem;
        if ('month1TargetValue' in item) {
          // 说明是部门分解到店铺和月份
          newItem.yearTargetManualInput = true;
        }
      }
    }

    newItem.targetValue = Number(item.targetValue);
    newItem.targetRate = Number(item.targetRate);
    if ('month1TargetValue' in item) {
      newItem.yearTargetValue = Number(item.targetValue);
      newItem.yearTargetRate = Number(item.targetRate);
      newItem.yearAwaitDistributionAmount = zeroNumber;
      MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
        const targetKeyName = `${monthName}TargetValue` as keyof typeof item;
        const rateKeyName = `${monthName}TargetRate` as keyof typeof item;
        (item[targetKeyName] as number) = Number(item[targetKeyName]);
        (item[rateKeyName] as number) = Number(item[rateKeyName]);
      });
    }
    if (goodsId) {
      const goodsItem = [{ label: goodsName, value: goodsId }];
      newItem.goodsId = goodsItem;
      updateGoodSelection(goodsItem);
    }
    if (isCompanyAndDecomposeMonth) {
      newItem.month = month + '月';
    }

    if (item.children) {
      newItem.children = handleFormatDetailList({
        data: item.children,
        isDeptAndDecomposeShop,
        isCopy,
        shopOptions,
        updateDepartmentSelection,
        updateGoodSelection,
        updateShopSelection,
      });
    }
    return { ...item, ...newItem } as StockSaleTargetCreateDetailFormValue;
  });

  // 如果不是copy，则直接返回，不需要过滤无权限的店铺
  if (!isCopy) {
    return newData;
  }

  const filterData = newData.filter((item) => !item.isShopNeedDelete);
  if (!isDeptAndDecomposeShop) {
    return filterData;
  }
  return newData.map((item) => ({
    ...item,
    children: item.children?.filter((child) => !child.isShopNeedDelete),
  }));
};

/** 给请求到目标执行情况接口的data数据追击uid */
export const handleFormatExecutionDetailList = (
  data: StockSaleTargetExecuteDetailVO[],
  isCompanyAndDecomposeMonth = false,
  isDeptAndDecomposeShop = false,
): StockSaleTargetExecuteDetailTable[] => {
  const newData = cloneDeep(data);
  return newData.map((item) => {
    const newItem: StockSaleTargetExecuteDetailTable = { id: item.id };
    const { month } = item;
    if (isCompanyAndDecomposeMonth) {
      newItem.month = month + '月';
    }
    if ('month1TargetValue' in item) {
      newItem.yearTargetValue = item.targetValue;
      newItem.yearTargetRate = item.targetRate;
    }
    if (isDeptAndDecomposeShop) {
      if ('deptName' in item) {
        newItem.objectName = item.deptName;
      }
      if ('shopName' in item) {
        newItem.objectName = item.shopName;
      }
    }

    if (item.children) {
      newItem.children = handleFormatExecutionDetailList(
        item.children,
        false,
        isDeptAndDecomposeShop,
      );
    }
    return { ...item, ...newItem } as StockSaleTargetExecuteDetailTable;
  });
};

/** 根据考核时间方式处理考核时间 */
const handleFormatTimeByAssessType = (assessType: number, timeRange: Dayjs) => {
  switch (assessType) {
    case AssessmentTimeMethodEnumObj.按年:
      return dayjs(timeRange).format(defaultDateFormat.year);
    case AssessmentTimeMethodEnumObj.按季:
      return formatToQuarter(timeRange);
    case AssessmentTimeMethodEnumObj.按月:
      return dayjs(timeRange).format(defaultDateFormat.month);
    default:
      return dayjs(timeRange).format(defaultDateFormat.month);
  }
};

/** 处理表单数据格式 */
export const handleFormatFormData = (
  value: StockSaleTargetCreateParamsFormValue,
): StockSaleTargetCreateParams => {
  const copyData = cloneDeep(value);
  const {
    detailList = [],
    decomposeDept = false,
    decomposeMonth = false,
    decomposeShop = false,
    assessType,
    timeRange,
    ...rest
  } = copyData;
  const newTimeRange = handleFormatTimeByAssessType(assessType, timeRange);
  const { assessDimension } = rest;
  // 公司+分解到月
  const isCompanyAndDecomposeMonth =
    assessDimension === AssessmentDimensionEnumObj.公司 &&
    !decomposeDept &&
    !decomposeShop &&
    !!decomposeMonth;
  const newDetailList = handleFormatDetailListData(
    detailList,
    isCompanyAndDecomposeMonth,
  );
  return {
    ...rest,
    assessType,
    timeRange: newTimeRange,
    decomposeDept: Number(decomposeDept),
    decomposeMonth: Number(decomposeMonth),
    decomposeShop: Number(decomposeShop),
    detailList: newDetailList,
  };
};

/** 处理表单数据中detailList的格式 */
export const handleFormatDetailListData = (
  detailList: StockSaleTargetCreateDetailFormValue[],
  isCompanyAndDecomposeMonth = false,
): StockSaleTargetCreateDetailVO[] => {
  const detailListData = isCompanyAndDecomposeMonth
    ? detailList.filter((item) => !item.month?.includes('小计'))
    : detailList;
  return detailListData.map((item) => {
    const { uid, deptId, shopId, goodsId, month, objectId, yearTargetValue } =
      item;
    const newItem: StockSaleTargetCreateDetailVO = {
      uid: uid ? uid : uuidv4(),
    };
    if (objectId) {
      const objectIdValue = objectId[0];
      if ('deptId' in item && objectIdValue) {
        newItem.deptId = objectIdValue?.value as string;
      }
      if ('shopId' in item && objectIdValue) {
        newItem.shopId = objectIdValue?.value as string;
      }
    }
    if (yearTargetValue) {
      newItem.targetValue = yearTargetValue;
    }
    if (deptId) {
      newItem.deptId = deptId[0]?.value as string;
    }
    if (shopId) {
      newItem.shopId = shopId[0]?.value;
    }
    if (goodsId) {
      newItem.goodsId = goodsId[0]?.value;
    }
    if (item.children) {
      newItem.children = handleFormatDetailListData(item.children);
    }

    const nowItem = { ...item, ...newItem } as StockSaleTargetCreateDetailVO;
    if (isCompanyAndDecomposeMonth && month) {
      nowItem.month = getMonthValue(month);
    }
    return nowItem;
  });
};

/** 根据月份获取数值 */
export const getMonthValue = (monthName: string) => {
  const month = monthName?.split('月')[0];
  return month ? Number(month) : 0;
};

/** 获取公司相关校验信息 */
export const getCompanyValidateMessage = (
  requestParams: StockSaleTargetCreateParamsFormValue,
  detailTotalTarget: number,
) => {
  const {
    decomposeDept,
    decomposeShop,
    decomposeMonth,
    totalTarget,
    detailList,
  } = requestParams;
  if (decomposeMonth) {
    if (decomposeDept || decomposeShop) {
      // 计算每个月的目标值合计是否等于全年，判断待分配额度是否为0就行
      const hasAwaitDistributionAmount = detailList?.some((item) => {
        return Number(item?.yearAwaitDistributionAmount ?? zeroNumber) !== 0;
      });
      if (hasAwaitDistributionAmount) {
        const mainTitle = decomposeDept ? '部门' : '店铺';
        return `${mainTitle}12个月的目标值合计需要等于全年目标`;
      }
      if (detailTotalTarget !== Number(totalTarget)) {
        const mainTitle = decomposeDept ? '部门' : '店铺';
        return `全年目标合计值需要等于所有${mainTitle}年度销售总目标`;
      }
      return;
    }
  }
  if (detailTotalTarget !== Number(totalTarget)) {
    return '销售总目标与目标分配合计值不一致，请重新分配';
  }
  return;
};

/** 获取部门相关校验信息 */
export const getDeptValidateMessage = (
  requestParams: StockSaleTargetCreateParamsFormValue,
  detailTotalTarget: number,
) => {
  const { decomposeShop, decomposeMonth, totalTarget, detailList } =
    requestParams;
  if (decomposeMonth) {
    // 计算每个月的目标值合计是否等于全年，判断待分配额度是否为0就行
    const hasAwaitDistributionAmount = detailList?.some((item) => {
      return Number(item?.yearAwaitDistributionAmount ?? zeroNumber) !== 0;
    });
    if (!decomposeShop) {
      if (hasAwaitDistributionAmount) {
        return '部门12个月的目标值合计需要等于全年目标';
      }
      if (detailTotalTarget !== Number(totalTarget)) {
        return '全年目标合计值需要等于所有部门年度销售总目标';
      }
      return;
    }
    if (hasAwaitDistributionAmount) {
      return '部门12个月的目标值合计需要等于全年目标';
    }

    // 判断每个item中的children中每个月的目标值合计是否等于全年，判断待分配额度是否为0就行
    const hasChildrenAwaitDistributionAmount = detailList?.some((item) => {
      return item.children?.some((child) => {
        return Number(child?.yearAwaitDistributionAmount ?? zeroNumber) !== 0;
      });
    });
    if (hasChildrenAwaitDistributionAmount) {
      return '店铺12个月的目标值合计需要等于全年目标';
    }

    // 判断每个item中的children的targetValue是否等于item的targetValue
    const hasChildrenTargetValueNotEqual = detailList?.some((item) => {
      const childrenTotalTarget = retainNumberTwoDecimal(
        item.children?.reduce((total, child) => {
          return total + Number(child.yearTargetValue ?? zeroNumber);
        }, zeroNumber) ?? zeroNumber,
      );
      return childrenTotalTarget !== Number(item.yearTargetValue ?? zeroNumber);
    });
    if (hasChildrenTargetValueNotEqual) {
      return '部门下的店铺的目标值合计值需要等于部门的目标';
    }
    if (detailTotalTarget !== Number(totalTarget)) {
      return '部门的目标合计值需要等于所有部门年度销售总目标';
    }
    return;
  }
  // 只分解到店铺
  if (decomposeShop) {
    // 判断每个item中的children中每个月的目标值合计是否等于全年，判断待分配额度是否为0就行
    const hasChildrenAwaitDistributionAmount = detailList?.some((item) => {
      return item.children?.some((child) => {
        return Number(child?.yearAwaitDistributionAmount ?? zeroNumber) !== 0;
      });
    });
    if (hasChildrenAwaitDistributionAmount) {
      return '店铺12个月的目标值合计需要等于全年目标';
    }

    // 判断每个item中的children的targetValue是否等于item的targetValue
    const hasChildrenTargetValueNotEqual = detailList?.some((item) => {
      const childrenTotalTarget = retainNumberTwoDecimal(
        item.children?.reduce((total, child) => {
          return total + Number(child.targetValue ?? zeroNumber);
        }, zeroNumber) ?? zeroNumber,
      );
      return childrenTotalTarget !== Number(item.targetValue ?? zeroNumber);
    });
    if (hasChildrenTargetValueNotEqual) {
      return '部门下的店铺的目标值合计值需要等于部门的目标';
    }
    if (detailTotalTarget !== Number(totalTarget)) {
      return '部门的目标合计值需要等于所有部门年度销售总目标';
    }
    return;
  }
  // 都没分解
  if (detailTotalTarget !== Number(totalTarget)) {
    return '销售总目标与目标分配合计值不一致，请重新分配';
  }
  return;
};

/** 获取店铺相关校验信息 */
export const getShopValidateMessage = (
  requestParams: StockSaleTargetCreateParamsFormValue,
  detailTotalTarget: number,
) => {
  const { decomposeMonth, totalTarget, detailList } = requestParams;
  if (decomposeMonth) {
    // 计算每个月的目标值合计是否等于全年，判断待分配额度是否为0就行
    const hasAwaitDistributionAmount = detailList?.some((item) => {
      return Number(item?.yearAwaitDistributionAmount ?? zeroNumber) !== 0;
    });
    if (hasAwaitDistributionAmount) {
      return '店铺12个月的目标值合计需要等于全年目标';
    }

    if (detailTotalTarget !== Number(totalTarget)) {
      return '全年目标合计值需要等于所有部门年度销售总目标';
    }
    return;
  }
  if (detailTotalTarget !== Number(totalTarget)) {
    return '销售总目标与目标分配合计值不一致，请重新分配';
  }
  return;
};

/** 获取商品相关校验信息 */
export const getGoodsValidateMessage = (
  requestParams: StockSaleTargetCreateParamsFormValue,
  detailTotalTarget: number,
) => {
  const { decomposeMonth, totalTarget, detailList } = requestParams;
  if (decomposeMonth) {
    // 计算每个月的目标值合计是否等于全年，判断待分配额度是否为0就行
    const hasAwaitDistributionAmount = detailList?.some((item) => {
      return (item?.yearAwaitDistributionAmount ?? zeroNumber) !== 0;
    });
    if (hasAwaitDistributionAmount) {
      return '商品12个月的目标值合计需要等于全年目标';
    }

    if (detailTotalTarget !== Number(totalTarget)) {
      return '全年目标合计值需要等于所有部门年度销售总目标';
    }
    return;
  }
  if (detailTotalTarget !== Number(totalTarget)) {
    return '销售总目标与目标分配合计值不一致，请重新分配';
  }
  return;
};

/** 根据不同状态，获取不同的校验结果消息提示 */
export const getValidateMessage = (
  formValues: StockSaleTargetCreateParamsFormValue,
) => {
  const { assessDimension, detailList } = formValues;
  if (!detailList?.length) {
    return;
  }

  const detailTotalTarget = retainNumberTwoDecimal(
    detailList?.reduce((total, item) => {
      // 季度不参与计算
      if (item.month?.includes('小计')) {
        return total;
      }
      if ('yearTargetValue' in item) {
        return total + Number(item.yearTargetValue ?? zeroNumber);
      }
      return total + Number(item.targetValue ?? zeroNumber);
    }, zeroNumber) ?? zeroNumber,
  );
  switch (assessDimension) {
    case AssessmentDimensionEnumObj.公司:
      return getCompanyValidateMessage(formValues, detailTotalTarget);
    case AssessmentDimensionEnumObj.部门:
      return getDeptValidateMessage(formValues, detailTotalTarget);
    case AssessmentDimensionEnumObj.店铺:
      return getShopValidateMessage(formValues, detailTotalTarget);
    case AssessmentDimensionEnumObj.商品:
      return getGoodsValidateMessage(formValues, detailTotalTarget);
    default:
      return;
  }
};
/** 获取目标执行情况的合计数据 */
export const getTargetExecuteSummaryData = (
  resData: StockSaleTargetExecuteQueryVO,
) => {
  if (!resData) {
    return {};
  }

  const {
    completeRatePageTotal,
    finishedPageTotal,
    targetPageTotal,
    unfinishedPageTotal,
    // 第一个月
    month1CompleteRatePageTotal,
    month1FinishedPageTotal,
    month1TargetValuePageTotal,
    month1UnfinishedPageTotal,
    // 第二个月
    month2CompleteRatePageTotal,
    month2FinishedPageTotal,
    month2TargetValuePageTotal,
    month2UnfinishedPageTotal,
    // 第三个月
    month3CompleteRatePageTotal,
    month3FinishedPageTotal,
    month3TargetValuePageTotal,
    month3UnfinishedPageTotal,
    // 第四个月
    month4CompleteRatePageTotal,
    month4FinishedPageTotal,
    month4TargetValuePageTotal,
    month4UnfinishedPageTotal,

    // 第五个月
    month5CompleteRatePageTotal,
    month5FinishedPageTotal,
    month5TargetValuePageTotal,
    month5UnfinishedPageTotal,
    // 第六个月
    month6CompleteRatePageTotal,
    month6FinishedPageTotal,
    month6TargetValuePageTotal,
    month6UnfinishedPageTotal,
    // 第七个月
    month7CompleteRatePageTotal,
    month7FinishedPageTotal,
    month7TargetValuePageTotal,
    month7UnfinishedPageTotal,
    // 第八个月
    month8CompleteRatePageTotal,
    month8FinishedPageTotal,
    month8TargetValuePageTotal,
    month8UnfinishedPageTotal,
    // 第九个月
    month9CompleteRatePageTotal,
    month9FinishedPageTotal,
    month9TargetValuePageTotal,
    month9UnfinishedPageTotal,
    // 第十个月
    month10CompleteRatePageTotal,
    month10FinishedPageTotal,
    month10TargetValuePageTotal,
    month10UnfinishedPageTotal,
    // 第十一个月
    month11CompleteRatePageTotal,
    month11FinishedPageTotal,
    month11TargetValuePageTotal,
    month11UnfinishedPageTotal,
    // 第十二个月
    month12CompleteRatePageTotal,
    month12FinishedPageTotal,
    month12TargetValuePageTotal,
    month12UnfinishedPageTotal,
  } = resData;
  return {
    completeRate: completeRatePageTotal,
    finished: finishedPageTotal,
    targetValue: targetPageTotal,
    yearTargetValue: targetPageTotal,
    unfinished: unfinishedPageTotal,
    month1CompleteRate: month1CompleteRatePageTotal,
    month1Finished: month1FinishedPageTotal,
    month1TargetValue: month1TargetValuePageTotal,
    month1Unfinished: month1UnfinishedPageTotal,
    month2CompleteRate: month2CompleteRatePageTotal,
    month2Finished: month2FinishedPageTotal,
    month2TargetValue: month2TargetValuePageTotal,
    month2Unfinished: month2UnfinishedPageTotal,
    month3CompleteRate: month3CompleteRatePageTotal,
    month3Finished: month3FinishedPageTotal,
    month3TargetValue: month3TargetValuePageTotal,
    month3Unfinished: month3UnfinishedPageTotal,
    month4CompleteRate: month4CompleteRatePageTotal,
    month4Finished: month4FinishedPageTotal,
    month4TargetValue: month4TargetValuePageTotal,
    month4Unfinished: month4UnfinishedPageTotal,
    month5CompleteRate: month5CompleteRatePageTotal,
    month5Finished: month5FinishedPageTotal,
    month5TargetValue: month5TargetValuePageTotal,
    month5Unfinished: month5UnfinishedPageTotal,
    month6CompleteRate: month6CompleteRatePageTotal,
    month6Finished: month6FinishedPageTotal,
    month6TargetValue: month6TargetValuePageTotal,
    month6Unfinished: month6UnfinishedPageTotal,
    month7CompleteRate: month7CompleteRatePageTotal,
    month7Finished: month7FinishedPageTotal,
    month7TargetValue: month7TargetValuePageTotal,
    month7Unfinished: month7UnfinishedPageTotal,
    month8CompleteRate: month8CompleteRatePageTotal,
    month8Finished: month8FinishedPageTotal,
    month8TargetValue: month8TargetValuePageTotal,
    month8Unfinished: month8UnfinishedPageTotal,
    month9CompleteRate: month9CompleteRatePageTotal,
    month9Finished: month9FinishedPageTotal,
    month9TargetValue: month9TargetValuePageTotal,
    month9Unfinished: month9UnfinishedPageTotal,
    month10CompleteRate: month10CompleteRatePageTotal,
    month10Finished: month10FinishedPageTotal,
    month10TargetValue: month10TargetValuePageTotal,
    month10Unfinished: month10UnfinishedPageTotal,
    month11CompleteRate: month11CompleteRatePageTotal,
    month11Finished: month11FinishedPageTotal,
    month11TargetValue: month11TargetValuePageTotal,
    month11Unfinished: month11UnfinishedPageTotal,
    month12CompleteRate: month12CompleteRatePageTotal,
    month12Finished: month12FinishedPageTotal,
    month12TargetValue: month12TargetValuePageTotal,
    month12Unfinished: month12UnfinishedPageTotal,
  };
};
