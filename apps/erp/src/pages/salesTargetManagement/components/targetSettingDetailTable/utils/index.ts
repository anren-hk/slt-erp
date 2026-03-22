/* eslint-disable @typescript-eslint/no-magic-numbers */
import {
  MONTHS_EN_LIST,
  MONTHS_LIST,
} from '@/pages/salesTargetManagement/utils/constants';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import {
  AMOUNT_DECIMALS,
  HUNDRED,
  MONTH_COUNT,
  zeroNumber,
  type CommonSelectEnumString,
} from '@slt/utils';
import { cloneDeep, isNil } from 'lodash-es';
import type { StockSaleTargetCreateDetailFormValue } from '../types';
import type { BasicShopSearchInputDTO } from '@slt/services';
import { v4 as uuidv4 } from 'uuid';
import {
  AssessmentDimensionEnumObj,
  type StockSaleTargetExecuteDetailTable,
} from '@/pages/salesTargetManagement/types';
import type { IOption } from '@slt/base-ui';

export const MINUS_TWO = -2;

const findMonthInString = (str?: string) => {
  if (!str) {
    return;
  }

  // 将输入字符串转换为小写，以便不区分大小写匹配
  const lowerCaseStr = str.toLowerCase();
  const monthKey = lowerCaseStr.split('targetvalue');
  return monthKey[0];
};

/** 根据目标字段值，计算占比 */
export const getRate = (targetValue: number, totalTargetValue: number) => {
  if (totalTargetValue === zeroNumber) {
    return zeroNumber;
  }
  return retainNumberTwoDecimal((targetValue / totalTargetValue) * HUNDRED);
};

/** 计算全年的待分配额度 */
const getAwaitDistributionValue = (
  monthTotalValue: number,
  yearTargetValue: number,
) => {
  return retainNumberTwoDecimal(yearTargetValue - monthTotalValue);
};

/** 获取当前编辑行的占比 */
export const getRecordDataRate = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  changed: Partial<StockSaleTargetCreateDetailFormValue>;
  totalTargetValue: number;
  isDepartmentAndDecomposeShop: boolean;
}) => {
  const {
    record,
    changed,
    totalTargetValue = zeroNumber,
    isDepartmentAndDecomposeShop,
  } = options;
  if (!changed || !record) {
    return record;
  }

  // 判断changed中key的类型，根据不同类型处理不同字段的rate
  const changedKey = Object.keys(changed)[0];
  // changedKey只会有这几种情况：targetValue、yearTargetValue、{MONTHS_EN_LIST[0]}targetValue
  const key = findMonthInString(changedKey);
  // 是否是部门分解到店铺，并且修改的是部门
  const needInputTag = isDepartmentAndDecomposeShop && 'deptId' in record;
  if (!key) {
    // 说明不是分解到月，只是修改了targetValue
    const changedValue = changed.targetValue;
    const newRecord: StockSaleTargetCreateDetailFormValue = {
      ...record,
      targetRate: getRate(changedValue ?? zeroNumber, totalTargetValue),
    };
    if (!needInputTag) {
      return newRecord;
    }
    // 如果是部门分解到店铺，如果修改的是部门，需要判断是否手动输入了targetValue
    if (isNil(changedValue)) {
      newRecord.targetManualInput = false;
      return newRecord;
    }

    // 用户手动输入了targetValue，并且值不为空，需要添加手动输入的标识
    newRecord.targetManualInput = true;
    return newRecord;
  }

  const targetKey =
    `${key}TargetValue` as keyof StockSaleTargetCreateDetailFormValue;
  const rateKey =
    `${key}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
  const tagInputKey =
    `${key}TargetManualInput` as keyof StockSaleTargetCreateDetailFormValue;

  // 获取每个月的目标合计
  const monthTotalValue =
    MONTHS_EN_LIST.slice(0, -1).reduce((totalMonthValue, monthName) => {
      const monthTargetValue = record[
        `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
      ] as number;
      return (totalMonthValue ?? zeroNumber) + (monthTargetValue ?? zeroNumber);
    }, zeroNumber) ?? zeroNumber;

  if (key !== 'year') {
    const monthTargetValue = changed[targetKey] as number;
    // 月占比 = 月目标/全年目标
    const rateValue = getRate(
      monthTargetValue ?? zeroNumber,
      record.yearTargetValue ?? zeroNumber,
    );
    // 计算全年的待分配额度
    const yearAwaitDistributionAmount = getAwaitDistributionValue(
      monthTotalValue,
      record.yearTargetValue ?? zeroNumber,
    );

    const newRecord: StockSaleTargetCreateDetailFormValue = {
      ...record,
      yearAwaitDistributionAmount,
      [rateKey]: rateValue,
    };

    // 当修改的月份的目标值时，只有部门需要判断是否手动输入
    if (!needInputTag) {
      return newRecord;
    }
    if (isNil(monthTargetValue)) {
      (newRecord[tagInputKey] as boolean) = false;
      return newRecord;
    }

    // 用户手动输入了targetValue，并且值不为空，需要添加手动输入的标识
    (newRecord[tagInputKey] as boolean) = true;
    return newRecord;
  }

  // 全年占比 = 全年目标/总目标
  const yearRateValue = getRate(
    (changed[targetKey] as number) ?? zeroNumber,
    totalTargetValue,
  );

  // 如果改了全年目标，还需要重新计算月份的目标占比
  const copyRecord = cloneDeep(record);
  MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
    const monthTargetValue = record[
      `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
    ] as number;
    const monthRateKey =
      `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
    const newMonthRate = getRate(
      monthTargetValue ?? zeroNumber,
      changed.yearTargetValue ?? zeroNumber,
    );
    (copyRecord[monthRateKey] as number) = newMonthRate;
  });

  const newRecord: StockSaleTargetCreateDetailFormValue = {
    ...copyRecord,
    targetValue: changed.yearTargetValue,
    [rateKey]: yearRateValue,
    yearAwaitDistributionAmount: getAwaitDistributionValue(
      monthTotalValue,
      changed.yearTargetValue ?? zeroNumber,
    ),
  };
  // 如果修改的是全年目标，不管是部门还是店铺，都需要判断是否手动输入
  if (!isDepartmentAndDecomposeShop) {
    return newRecord;
  }
  if (isNil(changed.yearTargetValue)) {
    (newRecord[tagInputKey] as boolean) = false;
    return newRecord;
  }

  // 用户手动输入了targetValue，并且值不为空，需要添加手动输入的标识
  (newRecord[tagInputKey] as boolean) = true;
  return newRecord;
};

/** 处理部门+分解到店铺时，获取当前编辑行的占比 */
export const getRecordRateByObject = (options: {
  dataSource: StockSaleTargetCreateDetailFormValue[];
  record: StockSaleTargetCreateDetailFormValue;
  changed: Partial<StockSaleTargetCreateDetailFormValue>;
  totalTargetValue: number;
}) => {
  const {
    dataSource,
    record,
    changed,
    totalTargetValue = zeroNumber,
  } = options;
  const dataList = cloneDeep(dataSource);
  if (!changed || !record) {
    return record;
  }
  if ('deptId' in record) {
    return getRecordDataRate({
      record,
      changed,
      totalTargetValue,
      isDepartmentAndDecomposeShop: true,
    });
  }

  // 从dataSource中找到，item的children中uid与record.uid相同的元素
  const currentDeptRecord = dataList.find((item) => {
    return item.children?.some((child) => child.uid === record.uid);
  });
  if (!currentDeptRecord) {
    return record;
  }

  const isSplitMonth = 'yearTargetValue' in record;
  const targetValue = isSplitMonth
    ? currentDeptRecord.yearTargetValue
    : currentDeptRecord.targetValue;
  const currentRecord = getRecordDataRate({
    record,
    changed,
    totalTargetValue: targetValue ?? zeroNumber,
    isDepartmentAndDecomposeShop: true,
  });
  // 将currentDeptItem中的children中的record替换为currentRecord
  currentDeptRecord.children = currentDeptRecord.children?.map((child) => {
    if (child.uid === currentRecord.uid) {
      return currentRecord;
    }
    return child;
  });
  return currentDeptRecord;
};

/** 处理按对象平均分配的尾差 */
const handleFormatDataByObject = (options: {
  totalTargetValue: number;
  data: StockSaleTargetCreateDetailFormValue[];
  isNeedInt: boolean;
  childrenShopList?: StockSaleTargetCreateDetailFormValue[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { totalTargetValue, data, isNeedInt, childrenShopList } = options;
  const copyData = cloneDeep(data);
  // 删除并取出最后一个元素
  const lastItem = copyData.pop();
  if (!lastItem) {
    return copyData;
  }

  // 计算剩余目标总和
  const remainTotalTargetValue = copyData.reduce((total, item) => {
    return total + Number(item.targetValue ?? zeroNumber);
  }, zeroNumber);
  // 计算剩余占比总和
  const remainTotalTargetRate = copyData.reduce((total, item) => {
    return total + Number(item.targetRate ?? zeroNumber);
  }, zeroNumber);
  // 计算最后一个元素的targetValue
  const lastTargetValue = retainNumberTwoDecimal(
    totalTargetValue - remainTotalTargetValue,
  );
  // 计算最后一个元素的targetRate
  const lastTargetRate = retainNumberTwoDecimal(
    HUNDRED - remainTotalTargetRate,
  );
  const newLastItem = {
    ...lastItem,
    targetValue: isNeedInt ? Math.floor(lastTargetValue) : lastTargetValue,
    targetRate: lastTargetRate,
  };
  // 如果最后一个元素有children，则要重新平均分配
  if (newLastItem.children?.length && childrenShopList?.length) {
    // 从children中找到uid在childrenShopList中的元素
    const lastChildren = newLastItem.children.filter((child) =>
      childrenShopList.some((shop) => shop.uid === child.uid),
    );

    const itemTotalTargetValue = newLastItem.targetValue ?? zeroNumber;
    const targetValue = retainNumberTwoDecimal(
      itemTotalTargetValue / lastChildren.length,
    );
    const newTargetValue = isNeedInt ? Math.floor(targetValue) : targetValue;
    const newSelectedChildRows = lastChildren.map((item) => ({
      ...item,
      targetValue: newTargetValue,
      targetRate: getRate(newTargetValue, itemTotalTargetValue),
    }));
    const formatChildren = handleFormatDataByObject({
      totalTargetValue: itemTotalTargetValue,
      data: newSelectedChildRows,
      isNeedInt,
    });
    newLastItem.children = newLastItem.children?.map((item) => {
      const findChild = formatChildren.find((child) => child.uid === item.uid);
      return findChild ?? item;
    });
  }
  return [...copyData, newLastItem] as StockSaleTargetCreateDetailFormValue[];
};

/** 处理按月平均分配的尾差 */
const handleFormatDataByMonth = (options: {
  totalTargetValue: number;
  data: StockSaleTargetCreateDetailFormValue[];
  isNeedInt: boolean;
  childrenShopList?: StockSaleTargetCreateDetailFormValue[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { totalTargetValue, data, isNeedInt, childrenShopList } = options;
  const copyData = cloneDeep(data);
  // 删除并取出最后一个元素
  const lastItem = copyData.pop();
  if (!lastItem) {
    return copyData;
  }

  // 计算剩余年目标总和
  const remainTotalYearTargetValue = copyData.reduce((total, item) => {
    return total + Number(item.yearTargetValue ?? zeroNumber);
  }, zeroNumber);
  // 计算剩余年占比总和
  const remainTotalYearTargetRate = copyData.reduce((total, item) => {
    return total + Number(item.yearTargetRate ?? zeroNumber);
  }, zeroNumber);
  // 计算最后一个元素的yearTargetValue
  const lastYearTargetValue = retainNumberTwoDecimal(
    totalTargetValue - remainTotalYearTargetValue,
  );
  const newLastYearTargetValue = isNeedInt
    ? Math.floor(lastYearTargetValue)
    : lastYearTargetValue;
  // 计算最后一个元素的yearTargetRate
  const lastYearTargetRate = retainNumberTwoDecimal(
    HUNDRED - remainTotalYearTargetRate,
  );
  const newLastItem = {
    ...lastItem,
    yearTargetValue: newLastYearTargetValue,
    yearTargetRate: lastYearTargetRate,
    targetValue: newLastYearTargetValue,
  };

  if (newLastItem.children?.length && childrenShopList?.length) {
    // 从children中找到uid在childrenShopList中的元素
    const lastChildren = newLastItem.children.filter((child) =>
      childrenShopList.some((shop) => shop.uid === child.uid),
    );

    const itemTotalTargetValue = newLastItem.yearTargetValue ?? zeroNumber;
    const monthTargetValue = retainNumberTwoDecimal(
      itemTotalTargetValue / lastChildren.length,
    );
    const newMonthTargetValue = isNeedInt
      ? Math.floor(monthTargetValue)
      : monthTargetValue;
    const newSelectedChildRows = lastChildren.map((item) => ({
      ...item,
      yearTargetValue: newMonthTargetValue,
      yearTargetRate: getRate(newMonthTargetValue, itemTotalTargetValue),
    }));
    const formatChildren = handleFormatDataByMonth({
      totalTargetValue: itemTotalTargetValue,
      data: newSelectedChildRows,
      isNeedInt,
    });
    newLastItem.children = newLastItem.children.map((item) => {
      const findChild = formatChildren.find((child) => child.uid === item.uid);
      return findChild ?? item;
    });
  }

  const newYearData = [
    ...copyData,
    newLastItem,
  ] as StockSaleTargetCreateDetailFormValue[];
  // 处理月份尾差
  return newYearData.map((item) => {
    // 计算1到11月份的目标总和
    const monthTotalValue =
      MONTHS_EN_LIST.slice(0, MINUS_TWO).reduce(
        (totalMonthValue, monthName) => {
          const monthTargetValue = item[
            `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
          ] as number;
          return totalMonthValue + Number(monthTargetValue ?? zeroNumber);
        },
        zeroNumber,
      ) ?? zeroNumber;

    // 计算1到11月份的占比总和
    const monthTotalRate =
      MONTHS_EN_LIST.slice(0, MINUS_TWO).reduce((totalRateValue, monthName) => {
        const monthTargetRate = item[
          `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue
        ] as number;
        return totalRateValue + Number(monthTargetRate ?? zeroNumber);
      }, zeroNumber) ?? zeroNumber;
    // 计算最后一个月份的TargetValue
    const lastMonthTargetValue = retainNumberTwoDecimal(
      Number(item?.yearTargetValue ?? zeroNumber) - monthTotalValue,
    );
    // 计算最后一个月份的TargetRate
    const lastMonthTargetRate = retainNumberTwoDecimal(
      HUNDRED - monthTotalRate,
    );
    return {
      ...item,
      [`${MONTHS_EN_LIST[11]}TargetValue`]: isNeedInt
        ? Math.floor(lastMonthTargetValue)
        : lastMonthTargetValue,
      [`${MONTHS_EN_LIST[11]}TargetRate`]: lastMonthTargetRate,
    };
  });
};

/** 拿到选择的数据中，包含deptId的数据和不包含deptId的数据 */
const getSplitListByDept = (
  selectedRows: StockSaleTargetCreateDetailFormValue[],
) => {
  const withDeptList: StockSaleTargetCreateDetailFormValue[] = [];
  const withoutDeptList: StockSaleTargetCreateDetailFormValue[] = [];

  selectedRows.forEach((item) => {
    // 检查对象是否包含deptId属性
    if ('deptId' in item) {
      withDeptList.push(item);
    } else {
      withoutDeptList.push(item);
    }
  });

  return {
    withDeptList,
    withoutDeptList,
  };
};

/**
 * 处理对象选择的情况，根据被选择的子项，找到其父级
 * @return 返回父级及其被选择的子项
 */
const findParentByChildrenUIds = (
  dataList: StockSaleTargetCreateDetailFormValue[],
  selectedChildrenList: StockSaleTargetCreateDetailFormValue[],
) => {
  // 将childItems中的uid转换为Set以提高查找效率
  const uidSet = new Set(selectedChildrenList.map((item) => item.uid));
  const result: StockSaleTargetCreateDetailFormValue[] = [];

  // 遍历原始数据
  dataList.forEach((parent) => {
    // 检查children是否存在
    if (parent.children && parent.children.length > 0) {
      // 筛选出匹配的children
      const matchedChildren = parent.children.filter((child) =>
        uidSet.has(child.uid),
      );

      // 如果有匹配的children，添加到结果中
      if (matchedChildren.length > 0) {
        result.push(parent);
      }
    }
  });

  return result;
};

/** 合并原始部门列表和过滤后的部门列表 */
const mergeInitialReturnFilterByDepartment = (
  initialList: StockSaleTargetCreateDetailFormValue[],
  filterList: StockSaleTargetCreateDetailFormValue[],
) => {
  // 创建一个Map来存储合并后的数据，以uid为key
  const mergedMap = new Map<string, StockSaleTargetCreateDetailFormValue>();

  // 先处理initialList
  initialList.forEach((item) => {
    mergedMap.set(item.uid, item);
  });

  // 后处理filterList，这样可以覆盖相同uid的数据
  filterList.forEach((item) => {
    mergedMap.set(item.uid, item);
  });

  // 将Map转换回数组
  return Array.from(mergedMap.values());
};

/** 在部门+分解到店铺的情况下获取按对象平均分配结果 */
export const getAverageResultByObjectAndDecomposeShop = (options: {
  totalTargetValue: number;
  selectedRows: StockSaleTargetCreateDetailFormValue[];
  detailList: StockSaleTargetCreateDetailFormValue[];
  isNeedInt: boolean;
}) => {
  const { totalTargetValue, selectedRows, detailList, isNeedInt } = options;
  const { withDeptList, withoutDeptList } = getSplitListByDept(selectedRows);
  // 处理只选择了子级，没有选择父级的情况
  const otherDeptList = findParentByChildrenUIds(detailList, withoutDeptList);
  const shopUIds = withoutDeptList.map((item) => item.uid);
  // 合并withDeptList和departmentList，有uid重复的需要过滤
  const departmentList = mergeInitialReturnFilterByDepartment(
    withDeptList,
    otherDeptList,
  );

  const targetValue = retainNumberTwoDecimal(
    totalTargetValue / departmentList.length,
  );
  const newTargetValue = isNeedInt ? Math.floor(targetValue) : targetValue;
  const newWithDeptList = departmentList.map((item) => {
    const newItem = {
      ...item,
      targetValue: newTargetValue,
      targetRate: getRate(newTargetValue, totalTargetValue),
      // 添加手动输入表示
      targetManualInput: true,
    };
    const itemChildren = cloneDeep(item.children)?.filter((item) => {
      // 返回item.uid在withoutDeptUIds中的item
      return shopUIds.includes(item.uid);
    });
    if (!itemChildren?.length) {
      return newItem;
    }

    const childrenTargetValue = retainNumberTwoDecimal(
      targetValue / itemChildren.length,
    );
    const newChildrenTargetValue = isNeedInt
      ? Math.floor(childrenTargetValue)
      : childrenTargetValue;
    // 从ItemChildren找到uid在withoutDeptUIds的，计算其targetValue
    itemChildren.forEach((childItem) => {
      childItem.targetValue = newChildrenTargetValue;
      childItem.targetRate = getRate(newChildrenTargetValue, targetValue);
      // 添加手动输入表示
      childItem.targetManualInput = true;
    });
    const formatChildren = handleFormatDataByObject({
      totalTargetValue: targetValue,
      data: itemChildren,
      isNeedInt,
    });
    newItem.children = newItem.children?.map((item) => {
      const newItem = formatChildren.find(
        (childItem) => childItem.uid === item.uid,
      );
      return newItem ? newItem : item;
    });
    return newItem;
  }) as StockSaleTargetCreateDetailFormValue[];
  return { newWithDeptList, withoutDeptList };
};

/** 获取按对象平均分配结果 */
export const getAverageResultByObject = (options: {
  totalTargetValue: number;
  selectedRows: StockSaleTargetCreateDetailFormValue[];
  isDepartmentAndDecomposeShop: boolean;
  detailList: StockSaleTargetCreateDetailFormValue[];
  isNeedInt: boolean;
}) => {
  const {
    totalTargetValue,
    selectedRows,
    isDepartmentAndDecomposeShop,
    detailList,
    isNeedInt,
  } = options;
  let newSelectedRows: StockSaleTargetCreateDetailFormValue[];
  let childrenShopList: StockSaleTargetCreateDetailFormValue[] = [];
  if (isDepartmentAndDecomposeShop) {
    const { newWithDeptList, withoutDeptList } =
      getAverageResultByObjectAndDecomposeShop({
        totalTargetValue,
        selectedRows,
        detailList,
        isNeedInt,
      });
    newSelectedRows = newWithDeptList;
    childrenShopList = withoutDeptList;
  } else {
    const targetValue = retainNumberTwoDecimal(
      totalTargetValue / selectedRows.length,
    );
    const newTargetValue = isNeedInt ? Math.floor(targetValue) : targetValue;
    newSelectedRows = selectedRows.map((item) => ({
      ...item,
      targetValue: newTargetValue,
      targetRate: getRate(newTargetValue, totalTargetValue),
    }));
  }
  return handleFormatDataByObject({
    totalTargetValue,
    data: newSelectedRows,
    childrenShopList,
    isNeedInt,
  });
};

/** 处理分解到月情况下record的相关value的计算 */
export const formatRecordDataByMonth = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  monthTargetValue: number;
  yearTargetValue: number;
}) => {
  const { record, monthTargetValue, yearTargetValue } = options;
  MONTHS_EN_LIST.slice(0, MINUS_TWO).forEach((monthName) => {
    const valueKeyName =
      `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue;
    const rateKeyName =
      `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
    (record[valueKeyName] as number) = monthTargetValue;
    (record[rateKeyName] as number) = getRate(
      monthTargetValue,
      yearTargetValue,
    );
  });
};

/** 在部门+分解到店铺的情况下获取按月平均分配结果 */
export const getAverageResultByMonthAndDecomposeShop = (options: {
  totalTargetValue: number;
  selectedRows: StockSaleTargetCreateDetailFormValue[];
  detailList: StockSaleTargetCreateDetailFormValue[];
  isNeedInt: boolean;
}) => {
  const { totalTargetValue, selectedRows, detailList, isNeedInt } = options;
  const { withDeptList, withoutDeptList } = getSplitListByDept(selectedRows);
  // 处理只选择了子级，没有选择父级的情况
  const otherDeptList = findParentByChildrenUIds(detailList, withoutDeptList);
  const shopUIds = withoutDeptList.map((item) => item.uid);
  // 合并withDeptList和departmentList，有uid重复的需要过滤
  const departmentList = mergeInitialReturnFilterByDepartment(
    withDeptList,
    otherDeptList,
  );

  const yearTargetValue = retainNumberTwoDecimal(
    totalTargetValue / departmentList.length,
  );
  const newYearTargetValue = isNeedInt
    ? Math.floor(yearTargetValue)
    : yearTargetValue;
  const yearTargetRate = getRate(newYearTargetValue, totalTargetValue);
  const monthTargetValue = retainNumberTwoDecimal(
    newYearTargetValue / MONTH_COUNT,
  );
  const newMonthTargetValue = isNeedInt
    ? Math.floor(monthTargetValue)
    : monthTargetValue;
  const newWithDeptList = departmentList.map((item) => {
    const newItem = {
      ...item,
      yearTargetValue: newYearTargetValue,
      yearTargetRate,
      yearAwaitDistributionAmount: zeroNumber,
      targetValue: newYearTargetValue,
      yearTargetManualInput: true,
      month1TargetManualInput: true,
      month2TargetManualInput: true,
      month3TargetManualInput: true,
      month4TargetManualInput: true,
      month5TargetManualInput: true,
      month6TargetManualInput: true,
      month7TargetManualInput: true,
      month8TargetManualInput: true,
      month9TargetManualInput: true,
      month10TargetManualInput: true,
      month11TargetManualInput: true,
      month12TargetManualInput: true,
    };
    formatRecordDataByMonth({
      record: newItem,
      monthTargetValue: newMonthTargetValue,
      yearTargetValue: newYearTargetValue,
    });
    const itemChildren = cloneDeep(item.children)?.filter((item) => {
      return shopUIds.includes(item.uid);
    });
    if (!itemChildren?.length) {
      return newItem;
    }

    const childrenYearTargetValue = retainNumberTwoDecimal(
      newYearTargetValue / itemChildren.length,
    );
    const newChildrenYearTargetValue = isNeedInt
      ? Math.floor(childrenYearTargetValue)
      : childrenYearTargetValue;
    const childrenMonthTargetValue = retainNumberTwoDecimal(
      newChildrenYearTargetValue / MONTH_COUNT,
    );
    const newChildrenMonthTargetValue = isNeedInt
      ? Math.floor(childrenMonthTargetValue)
      : childrenMonthTargetValue;
    // 从ItemChildren找到uid在withoutDeptUIds的，计算其targetValue
    itemChildren?.forEach((childItem) => {
      childItem.yearTargetValue = newChildrenYearTargetValue;
      childItem.yearTargetRate = getRate(
        newChildrenYearTargetValue,
        yearTargetValue,
      );
      childItem.yearAwaitDistributionAmount = zeroNumber;
      childItem.targetValue = newChildrenYearTargetValue;
      // 添加手动输入表示
      childItem.yearTargetManualInput = true;

      formatRecordDataByMonth({
        record: childItem,
        monthTargetValue: newChildrenMonthTargetValue,
        yearTargetValue: newChildrenYearTargetValue,
      });
    });
    const formatChildren = handleFormatDataByMonth({
      totalTargetValue: yearTargetValue,
      data: itemChildren,
      isNeedInt,
    });
    newItem.children = newItem.children?.map((item) => {
      const newItem = formatChildren.find(
        (childItem) => childItem.uid === item.uid,
      );
      return newItem ? newItem : item;
    });
    return newItem;
  }) as StockSaleTargetCreateDetailFormValue[];
  return { newWithDeptList, withoutDeptList };
};

/** 获取按月平均分配结果 */
export const getAverageResultByMonth = (options: {
  totalTargetValue: number;
  selectedRows: StockSaleTargetCreateDetailFormValue[];
  isDepartmentAndDecomposeShop: boolean;
  detailList: StockSaleTargetCreateDetailFormValue[];
  isNeedInt: boolean;
}) => {
  const {
    totalTargetValue,
    selectedRows,
    isDepartmentAndDecomposeShop,
    detailList,
    isNeedInt,
  } = options;
  let newSelectedRows: StockSaleTargetCreateDetailFormValue[];
  let childrenShopList: StockSaleTargetCreateDetailFormValue[] = [];
  if (isDepartmentAndDecomposeShop) {
    const { newWithDeptList, withoutDeptList } =
      getAverageResultByMonthAndDecomposeShop({
        totalTargetValue,
        selectedRows,
        detailList,
        isNeedInt,
      });
    newSelectedRows = newWithDeptList;
    childrenShopList = withoutDeptList;
  } else {
    const yearTargetValue = retainNumberTwoDecimal(
      totalTargetValue / selectedRows.length,
    );
    const newYearTargetValue = isNeedInt
      ? Math.floor(yearTargetValue)
      : yearTargetValue;
    const yearTargetRate = getRate(newYearTargetValue, totalTargetValue);
    const monthTargetValue = retainNumberTwoDecimal(
      newYearTargetValue / MONTH_COUNT,
    );
    const newMonthTargetValue = isNeedInt
      ? Math.floor(monthTargetValue)
      : monthTargetValue;
    newSelectedRows = selectedRows.map((item) => {
      const yearAboutItem: StockSaleTargetCreateDetailFormValue = {
        ...item,
        yearTargetValue: newYearTargetValue,
        yearTargetRate,
        yearAwaitDistributionAmount: zeroNumber,
        targetValue: newYearTargetValue,
      };
      MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
        const valueKeyName =
          `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue;
        const rateKeyName =
          `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
        (yearAboutItem[valueKeyName] as number) = newMonthTargetValue;
        (yearAboutItem[rateKeyName] as number) = getRate(
          newMonthTargetValue,
          newYearTargetValue,
        );
      });
      return yearAboutItem;
    });
  }

  return handleFormatDataByMonth({
    totalTargetValue,
    data: newSelectedRows,
    childrenShopList,
    isNeedInt,
  });
};

/** 获取不同季度的值 */
const getRowValueByMonthValue = (
  data:
    | StockSaleTargetCreateDetailFormValue[]
    | StockSaleTargetExecuteDetailTable[],
  record:
    | StockSaleTargetCreateDetailFormValue
    | StockSaleTargetExecuteDetailTable,
) => {
  if (!record?.month) {
    return record;
  }

  let monthList:
    | StockSaleTargetCreateDetailFormValue[]
    | StockSaleTargetExecuteDetailTable[] = [];
  switch (record.month) {
    case MONTHS_LIST[3]:
      monthList = data.slice(0, 3);
      break;
    case MONTHS_LIST[7]:
      monthList = data.slice(4, 7);
      break;
    case MONTHS_LIST[11]:
      monthList = data.slice(8, 11);
      break;
    case MONTHS_LIST[15]:
      monthList = data.slice(12, 15);
      break;
    default:
      break;
  }

  const monthTotalValue = monthList.reduce((monthTotal, item) => {
    return monthTotal + Number(item.targetValue ?? zeroNumber);
  }, zeroNumber);

  const monthTotalRate = monthList.reduce((monthTotal, item) => {
    return monthTotal + Number(item.targetRate ?? zeroNumber);
  }, zeroNumber);

  const monthTotalFinished = monthList.reduce((monthTotal, item) => {
    return monthTotal + Number(item.finished ?? zeroNumber);
  }, zeroNumber);

  const monthTotalUnFinished = monthList.reduce((monthTotal, item) => {
    return monthTotal + Number(item.unfinished ?? zeroNumber);
  }, zeroNumber);

  return {
    ...record,
    targetValue: retainNumberTwoDecimal(monthTotalValue).toFixed(2),
    targetRate: retainNumberTwoDecimal(monthTotalRate).toFixed(2),
    finished: retainNumberTwoDecimal(monthTotalFinished).toFixed(2),
    unfinished: retainNumberTwoDecimal(monthTotalUnFinished).toFixed(2),
    completeRate: retainNumberTwoDecimal(
      (monthTotalFinished / monthTotalValue) * HUNDRED,
    ).toFixed(2),
  };
};

/** 计算季度合计（不需要在里面处理尾差，应该对月份数据处理尾差） */
export const getQuarterlyTotalData = (
  data:
    | StockSaleTargetCreateDetailFormValue[]
    | StockSaleTargetExecuteDetailTable[],
) => {
  return data.map((row) => {
    if (row.month?.includes('小计')) {
      return getRowValueByMonthValue(data, row);
    }
    return row;
  });
};

type IdValueType =
  | IOption[]
  | CommonSelectEnumString[]
  | BasicShopSearchInputDTO[];

/** 根据部门id来获取新的dataSource */
const getNewDataSourceByDeptId = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  value: IOption[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { record, dataSource, value } = options;
  if (value.length > 1) {
    // 追加数据
    const firstDeptItem = value.shift();
    // 先从dataSource中找到部门id不存的序号位置
    const currentIndex = dataSource.findIndex(
      (item) => !item.deptId || item.deptId.length === 0,
    );

    // 先从dataSource中找到对应的部门
    const newDataSource = dataSource.map((item) => {
      if (item.uid === record.uid) {
        return {
          ...item,
          deptId: firstDeptItem ? [firstDeptItem] : [],
        } as StockSaleTargetCreateDetailFormValue;
      }
      return item;
    });

    if (currentIndex === -1) {
      // 表示没有空部门行，则直接追加数据
      value.forEach((deptItem) => {
        newDataSource.push({
          uid: uuidv4(),
          deptId: [deptItem],
        });
      });
    } else {
      // 在空行前面追加数据
      value.forEach((deptItem, index) => {
        newDataSource.splice(currentIndex + index, 0, {
          uid: uuidv4(),
          deptId: [deptItem],
        });
      });
    }
    return newDataSource;
  }
  // 只选了一个数据，直接返回dataSource
  return dataSource;
};

/** 根据店铺id来获取新的dataSource */
const getNewDataSourceByShopId = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  value: BasicShopSearchInputDTO[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { record, dataSource, value } = options;
  if (value.length > 1) {
    // 追加数据
    const firstShopItem = value.shift();
    // 先从dataSource中找到店铺id不存在的序号位置
    const currentIndex = dataSource.findIndex(
      (item) => !item.shopId || item.shopId.length === 0,
    );

    // 先从dataSource中找到对应的店铺
    const newDataSource = dataSource.map((item) => {
      if (item.uid === record.uid) {
        return {
          ...item,
          shopId: [firstShopItem],
        } as StockSaleTargetCreateDetailFormValue;
      }
      return item;
    });

    if (currentIndex === -1) {
      // 表示没有空店铺行，则直接追加数据
      value.forEach((shopItem) => {
        newDataSource.push({
          uid: uuidv4(),
          shopId: [shopItem],
        });
      });
    } else {
      // 在空行前面追加数据
      value.forEach((shopItem, index) => {
        newDataSource.splice(currentIndex + index, 0, {
          uid: uuidv4(),
          shopId: [shopItem],
        });
      });
    }
    return newDataSource;
  }
  // 只选了一个数据，直接返回dataSource
  return dataSource;
};

/** 根据goodsId来获取新的dataSource */
const getNewDataSourceByProductId = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  value: CommonSelectEnumString[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { record, dataSource, value } = options;
  if (value.length > 1) {
    // 追加数据
    const firstProductItem = value.shift();
    // 先从dataSource中找到商品id不存的序号位置
    const currentIndex = dataSource.findIndex(
      (item) => !item.goodsId || item.goodsId.length === 0,
    );

    // 先从dataSource中找到对应的商品
    const newDataSource = dataSource.map((item) => {
      if (item.uid === record.uid) {
        return {
          ...item,
          goodsId: [firstProductItem],
        } as StockSaleTargetCreateDetailFormValue;
      }
      return item;
    });

    if (currentIndex === -1) {
      // 表示没有空部门行，则直接追加数据
      value.forEach((productItem) => {
        newDataSource.push({
          uid: uuidv4(),
          goodsId: [productItem],
        });
      });
    } else {
      // 在空行前面追加数据
      value.forEach((productItem, index) => {
        newDataSource.splice(currentIndex + index, 0, {
          uid: uuidv4(),
          goodsId: [productItem],
        });
      });
    }
    return newDataSource;
  }
  // 只选了一个数据，直接返回dataSource
  return dataSource;
};

/**
 * 根据id名称来获取新的dataSource
 * idName: 'goodsId' | 'shopId' | 'deptId'
 */
export const getNewDataSourceByIdName = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  changedKey: string;
}) => {
  const { record, dataSource, changedKey } = options;
  const detailList = cloneDeep(dataSource);
  // 只会是数组
  const value = record[
    changedKey as keyof typeof record
  ] as unknown as IdValueType;
  const changedValue = cloneDeep(value);
  if (!changedValue?.length) {
    // 当值被清空时，直接返回dataSource
    return dataSource;
  }
  switch (changedKey) {
    case 'deptId': {
      return getNewDataSourceByDeptId({
        record,
        dataSource: detailList,
        value: changedValue as IOption[],
      });
    }
    case 'shopId':
      return getNewDataSourceByShopId({
        record,
        dataSource: detailList,
        value: changedValue as BasicShopSearchInputDTO[],
      });
    case 'goodsId':
      return getNewDataSourceByProductId({
        record,
        dataSource: detailList,
        value: changedValue as CommonSelectEnumString[],
      });
    default:
      return dataSource;
  }
};

/** 在objectI中根据部门id来获取新的dataSource */
const getNewDepDataSourceByObjectId = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  value: IOption[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { record, dataSource, value } = options;
  if (value.length > 1) {
    // 追加数据
    const firstDeptItem = value.shift();
    // 先从dataSource中找到部门id不存在的序号位置
    const currentIndex = dataSource.findIndex(
      (item) => !item.deptId || item.deptId.length === 0,
    );

    // 先从dataSource中找到对应的部门
    const newDataSource = dataSource.map((item) => {
      if (item.uid === record.uid) {
        return {
          ...item,
          objectId: [firstDeptItem],
          deptId: [firstDeptItem],
        } as StockSaleTargetCreateDetailFormValue;
      }
      return item;
    });

    if (currentIndex === -1) {
      // 表示没有空部门行，则直接追加数据
      value.forEach((deptItem) => {
        newDataSource.push({
          uid: uuidv4(),
          deptId: [deptItem],
          objectId: [deptItem],
          children: [
            {
              uid: uuidv4(),
              objectId: undefined,
              shopId: undefined,
            },
          ],
        });
      });
    } else {
      // 在空行前面追加数据
      value.forEach((deptItem, index) => {
        newDataSource.splice(currentIndex + index, 0, {
          uid: uuidv4(),
          deptId: [deptItem],
          objectId: [deptItem],
          children: [
            {
              uid: uuidv4(),
              objectId: undefined,
              shopId: undefined,
            },
          ],
        });
      });
    }
    return newDataSource;
  }
  // 只选了一个数据，直接返回dataSource
  return dataSource;
};

/** 在objectI中根据店铺id来获取新的dataSource */
const getNewShopDataSourceByObjectId = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  value: BasicShopSearchInputDTO[];
}): StockSaleTargetCreateDetailFormValue[] => {
  const { record, dataSource, value } = options;
  if (value.length === 1) {
    const newDataSource = dataSource.map((item) => {
      const childrenUid = item.children?.map((child) => child.uid) || [];
      if (!childrenUid.includes(record.uid)) {
        return item;
      }

      const children =
        item.children?.map((child) => {
          if (child.uid === record.uid) {
            return {
              ...child,
              objectId: value,
              shopId: value,
            } as StockSaleTargetCreateDetailFormValue;
          }
          return child;
        }) ?? [];
      return {
        ...item,
        children,
      };
    });
    return newDataSource;
  }
  if (value.length > 1) {
    // 追加数据
    const firstShopItem = value.shift();
    const newDataSource = dataSource.map((item) => {
      const childrenUid = item.children?.map((child) => child.uid) || [];
      if (!childrenUid.includes(record.uid)) {
        return item;
      }

      const children =
        item.children?.map((child) => {
          if (child.uid === record.uid) {
            return {
              ...child,
              objectId: [firstShopItem],
              shopId: [firstShopItem],
            } as StockSaleTargetCreateDetailFormValue;
          }
          return child;
        }) ?? [];

      // 先从children中找到店铺id不存的序号位置
      const currentIndex = children.findIndex(
        (item) => !item.shopId || item.shopId.length === 0,
      );

      if (currentIndex === -1) {
        // 表示没有空店铺行，则直接追加数据
        value.forEach((shopItem) => {
          children.push({
            uid: uuidv4(),
            shopId: [shopItem],
            objectId: [shopItem],
          });
        });
      } else {
        // 在空行前面追加数据
        value.forEach((shopItem, index) => {
          children.splice(currentIndex + index, 0, {
            uid: uuidv4(),
            shopId: [shopItem],
            objectId: [shopItem],
          });
        });
      }

      return {
        ...item,
        children,
      };
    });
    return newDataSource;
  }
  // 只选了一个数据，直接返回dataSource
  return dataSource;
};

/**
 * 根据ObjectId名称来获取新的dataSource
 */
export const getNewDataSourceByObjectIdName = (options: {
  record: StockSaleTargetCreateDetailFormValue;
  dataSource: StockSaleTargetCreateDetailFormValue[];
  changedKey: string;
}) => {
  const { record, dataSource, changedKey } = options;
  // 只会是数组
  const value = record[
    changedKey as keyof typeof record
  ] as unknown as IdValueType;

  if (!value?.length) {
    // 当值被清空时，直接返回dataSource
    // 同时需要根据不同情况删除对应的shopId或者deptId
    if ('deptId' in record) {
      return dataSource.map((item) => {
        if (item.uid === record.uid) {
          return {
            ...item,
            [changedKey]: value,
            deptId: value,
          } as StockSaleTargetCreateDetailFormValue;
        }
        return item;
      });
    }
    if ('shopId' in record) {
      return dataSource.map((item) => {
        // 判断item的children中是否存在record.uid
        const childrenUid = item.children?.map((child) => child.uid) || [];
        if (!childrenUid.includes(record.uid)) {
          return item;
        }

        const children =
          item.children?.map((child) => {
            if (child.uid === record.uid) {
              return {
                ...child,
                [changedKey]: value,
                shopId: value,
              } as StockSaleTargetCreateDetailFormValue;
            }
            return child;
          }) ?? [];

        return {
          ...item,
          children,
        } as StockSaleTargetCreateDetailFormValue;
      });
    }
    return dataSource;
  }

  if ('deptId' in record) {
    return getNewDepDataSourceByObjectId({
      record,
      dataSource,
      value: value as IOption[],
    });
  }
  if ('shopId' in record) {
    return getNewShopDataSourceByObjectId({
      record,
      dataSource,
      value: value as BasicShopSearchInputDTO[],
    });
  }
  return dataSource;
};

/** 根据不同情况添加行 */
export const gwtAddRowByCondition = (options: {
  assessDimension: number;
  decomposeDept?: boolean;
  decomposeShop?: boolean;
}): StockSaleTargetCreateDetailFormValue | undefined => {
  const { assessDimension, decomposeDept, decomposeShop } = options;
  switch (assessDimension) {
    case AssessmentDimensionEnumObj.公司: {
      if (decomposeDept) {
        return {
          uid: uuidv4(),
          deptId: undefined,
        };
      }
      if (decomposeShop) {
        return {
          uid: uuidv4(),
          shopId: undefined,
        };
      }
      return undefined;
    }
    case AssessmentDimensionEnumObj.部门: {
      if (decomposeShop) {
        return {
          uid: uuidv4(),
          objectId: undefined,
          deptId: undefined,
          children: [
            {
              uid: uuidv4(),
              objectId: undefined,
              shopId: undefined,
            },
          ],
        };
      }
      return {
        uid: uuidv4(),
        deptId: undefined,
      };
    }
    case AssessmentDimensionEnumObj.店铺: {
      return {
        uid: uuidv4(),
        shopId: undefined,
      };
    }
    case AssessmentDimensionEnumObj.商品: {
      return {
        uid: uuidv4(),
        goodsId: undefined,
      };
    }
    default:
      return undefined;
  }
};

/** 处理部门+分解到店铺时，删除行操作 */
export const getNewDetailListBySelectedObject = (options: {
  selectedRows: StockSaleTargetCreateDetailFormValue[];
  dataList: StockSaleTargetCreateDetailFormValue[];
}) => {
  const { selectedRows, dataList } = options;
  const detailList = cloneDeep(dataList);
  const { withoutDeptList } = getSplitListByDept(selectedRows);
  const selectedRowKeys = selectedRows.map((item) => item.uid);

  // 没有选择店铺的情况
  if (!withoutDeptList.length) {
    const newDetailList =
      detailList?.filter((row) => !selectedRowKeys.includes(row.uid)) ?? [];
    // 已被删除的数据
    const deletedDeptList =
      detailList.filter((row) => selectedRowKeys.includes(row.uid)) ?? [];
    return {
      newDetailList,
      deletedDeptList,
      deletedShopList: [],
    };
  }

  // 处理只选择了子级，没有选择父级的情况
  const noSelectedDeptList = findParentByChildrenUIds(
    detailList,
    withoutDeptList,
  );
  // 子集对应的部门uid
  const noSelectedDeptUIds = noSelectedDeptList.map((item) => item.uid);
  // 子集店铺的uid
  const shopUIds = withoutDeptList.map((item) => item.uid);

  // 先过滤需要被删除的部门数据
  const newDetailList = detailList.filter(
    (row) => !selectedRowKeys.includes(row.uid),
  );
  // 拿到被删除的部门数据
  const deletedDeptList =
    detailList.filter((row) => selectedRowKeys.includes(row.uid)) ?? [];
  const deletedShopList: StockSaleTargetCreateDetailFormValue[] = [];

  const filterData = newDetailList.map((item) => {
    // 将部门中被选择的店铺过滤
    if (noSelectedDeptUIds.includes(item.uid)) {
      const newDeletedShopList =
        item.children?.filter((childrenItem) =>
          shopUIds.includes(childrenItem.uid),
        ) ?? [];
      deletedShopList.push(...newDeletedShopList);
      item.children = item.children?.filter(
        (childrenItem) => !shopUIds.includes(childrenItem.uid),
      );
    }
    return item;
  });
  const newDeletedDeptList = filterData.filter(
    (item) => !item.children?.length,
  );
  deletedDeptList.push(...newDeletedDeptList);
  return {
    newDetailList: filterData.filter((item) => item.children?.length),
    deletedShopList,
    deletedDeptList,
  };
};

/** 计算detailList中除最后一条的占比合计值 */
export const getDetailListRateTotalExceptLast = (options: {
  totalTargetValue: number;
  currentRecordTargetValue: number;
}) => {
  const { totalTargetValue, currentRecordTargetValue } = options;
  const otherTotalTargetValue = retainNumberTwoDecimal(
    totalTargetValue - currentRecordTargetValue,
  );

  return retainNumberTwoDecimal(
    (otherTotalTargetValue / totalTargetValue) * HUNDRED,
  );
};

/** 处理detailList的占比尾差 */
export const handleFormatDetailListRateTail = (options: {
  detailList: StockSaleTargetCreateDetailFormValue[];
}) => {
  const { detailList } = options;
  if (!detailList?.length) {
    return detailList;
  }

  const copyData = cloneDeep(detailList);
  const firstItem = copyData[0];
  // 是否公司只分解到月
  const isCompanyDecomposeToMonth = 'month' in firstItem;
  // 删除并取出最后一个元素
  const lastIndex = isCompanyDecomposeToMonth
    ? copyData.length - 2
    : copyData.length - 1;
  const lastItem = copyData.splice(lastIndex, 1)[0];
  if (!lastItem) {
    return copyData;
  }

  // 计算剩余占比总和
  const remainTotalRate = copyData.reduce((total, item) => {
    if ('yearTargetValue' in item) {
      return total + Number(item.yearTargetRate ?? zeroNumber);
    }
    // 季度不参与计算
    if (item.month?.includes('小计')) {
      return total;
    }
    return total + Number(item.targetRate ?? zeroNumber);
  }, zeroNumber);
  // 计算最后一个元素的占比
  const lastRate = retainNumberTwoDecimal(HUNDRED - remainTotalRate);
  if ('yearTargetValue' in firstItem) {
    const lastRecord = lastItem;
    lastRecord.yearTargetRate = lastRate;
    const newYearData = [
      ...copyData,
      lastRecord,
    ] as StockSaleTargetCreateDetailFormValue[];

    // 处理月份尾差
    return newYearData.map((item) => {
      // 先给每个月的占比重新计算
      MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
        const monthTargetValue = item[
          `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
        ] as number;
        const monthRateKey =
          `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
        (item[monthRateKey] as number) = getRate(
          monthTargetValue ?? zeroNumber,
          item.yearTargetValue ?? zeroNumber,
        );
      });

      // 计算月份的目标总和
      const monthTotalValue =
        MONTHS_EN_LIST.slice(0, -1).reduce((totalMonthValue, monthName) => {
          const monthTargetValue = item[
            `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
          ] as number;
          return totalMonthValue + Number(monthTargetValue ?? zeroNumber);
        }, zeroNumber) ?? zeroNumber;
      // 判断某个月份的目标值是否有值
      const isAllMonthTargetValue = MONTHS_EN_LIST.slice(0, -1).some(
        (monthName) => {
          const monthTargetValue = item[
            `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
          ] as number;
          return monthTargetValue !== undefined;
        },
      );
      if (
        !(monthTotalValue === item.yearTargetValue && isAllMonthTargetValue)
      ) {
        // 不相等不需要处理尾差
        return item;
      }

      // 计算1到11月份的占比总和
      const monthTotalRate =
        MONTHS_EN_LIST.slice(0, MINUS_TWO).reduce(
          (totalRateValue, monthName) => {
            const monthTargetRate = item[
              `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue
            ] as number;
            return totalRateValue + Number(monthTargetRate ?? zeroNumber);
          },
          zeroNumber,
        ) ?? zeroNumber;
      // 计算最后一个月份的TargetRate
      const lastMonthTargetRate = retainNumberTwoDecimal(
        HUNDRED - monthTotalRate,
      );
      return {
        ...item,
        [`${MONTHS_EN_LIST[11]}TargetRate`]: lastMonthTargetRate,
      };
    });
  }

  const newLastItem = {
    ...lastItem,
    targetRate: lastRate,
  };

  // 在copyData被删除的lastIndex插入
  copyData.splice(lastIndex, 0, newLastItem);
  return copyData;
};

/** 计算部门分解到店铺detailList的占比 */
export const handleGetDetailListRateByDeptSplitShop = (options: {
  dataSource: StockSaleTargetCreateDetailFormValue[];
  totalTargetValue: number;
  /** 当前编辑行（不要传newRecord）*/
  record?: StockSaleTargetCreateDetailFormValue;
  changedKey?: string;
  /** 改动的是否是部门下面的店铺 */
  isDeptShop?: boolean;
}) => {
  const {
    dataSource,
    totalTargetValue,
    record,
    changedKey,
    isDeptShop = false,
  } = options;

  const detailList = cloneDeep(dataSource);
  const key = findMonthInString(changedKey);
  const targetKeyName = key ? `${key}TargetValue` : 'targetValue';

  if (!key) {
    // 说明没有分解到月，改动的只会是targetValue
    const newDetailList = detailList.map((item) => {
      if (isDeptShop) {
        // 先判断当前编辑的部门是否是当前部门下的
        if (!item.children?.some((child) => child.uid === record?.uid)) {
          // 如果编辑的不是当前部门下的店铺，则不需要做任何处理
          return item;
        }
        // 说明改动的是部门下的店铺目标值，这时候店铺的占比是最新的，因为在getRecordDataRate中已经计算了，无需重新计算
        if (!item.targetManualInput) {
          // 当targetManualInput为false，表示部门未手动输入值，需要重新根据店铺目标的合计值来计算部门的目标值
          const childrenTotalValue =
            item.children?.reduce((totalValue, child) => {
              return totalValue + Number(child.targetValue ?? zeroNumber);
            }, zeroNumber) ?? zeroNumber;

          item.targetValue = childrenTotalValue;
          // 更新部门的新目标值后，需要重新计算部门下店铺的占比
          const newChildren = handleGetDetailListRate({
            dataSource: item.children ?? [],
            totalTargetValue: childrenTotalValue,
          });

          return {
            ...item,
            children: newChildren,
          };
        }
        // targetManualInput为true，表示部门手动输入了值，此时不需要重新计算部门的目标值
        return item;
      }

      if (item.uid !== record?.uid) {
        // 如果编辑的不是当前部门，则不需要做任何处理
        return item;
      }

      // isDeptShop为false说明改动的是部门的目标值，这时候部门的目标值是最新的，需要重新计算部门下店铺的占比
      const newChildren = handleGetDetailListRate({
        dataSource: item.children ?? [],
        totalTargetValue: item.targetValue ?? zeroNumber,
      });

      return {
        ...item,
        children: newChildren,
      };
    });

    return handleGetDetailListRate({
      dataSource: newDetailList,
      totalTargetValue: totalTargetValue ?? zeroNumber,
    });
  }

  // 说明分解到月了，改动的会是targetValue、yearTargetValue、month1TargetValue、month2TargetValue...
  // 处理部门的占比
  const newDetailList = detailList.map((item) => {
    if (isDeptShop) {
      // 先判断当前编辑的部门是否是当前部门下的
      if (!item.children?.some((child) => child.uid === record?.uid)) {
        // 如果编辑的不是当前部门下的店铺，则不需要做任何处理
        return item;
      }
      // 说明改动的是部门下的店铺目标值，这时候店铺的占比是最新的，但是需要根据情况计算店铺的全年目标值
      if (key === 'year') {
        // NOTE:注意！因为这里修改了年目标值，如果再去修改月份的目标值，将不会再重新根据月份的合计目标值计算年目标值
        // 说明改动的是全年目标值，并且在getRecordDataRate中已经重新了计算月份的占比
        // 只需要根据yearTargetManualInput判断是否需要更新部门的目标值
        if (!item.yearTargetManualInput) {
          // 当targetManualInput为false，表示部门未手动输入值，需要重新根据店铺目标的合计值来计算部门的目标值
          const childrenTotalValue = retainNumberTwoDecimal(
            item.children?.reduce((totalValue, child) => {
              return totalValue + Number(child.yearTargetValue ?? zeroNumber);
            }, zeroNumber) ?? zeroNumber,
          );
          item.yearTargetValue = childrenTotalValue;
          item.targetValue = childrenTotalValue;
          // 计算月目标值合计
          const monthTotalValue = retainNumberTwoDecimal(
            MONTHS_EN_LIST.slice(0, -1).reduce((totalMonthValue, monthName) => {
              const monthTargetValue =
                (item?.[
                  `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
                ] as number) ?? zeroNumber;
              return totalMonthValue + (monthTargetValue ?? zeroNumber);
            }, zeroNumber) ?? zeroNumber,
          );
          // 重新计算待分配额度
          item.yearAwaitDistributionAmount = retainNumberTwoDecimal(
            childrenTotalValue - monthTotalValue,
          );
          // 更新部门的新目标值后，需要重新计算部门下店铺的占比
          const newChildren = handleGetDetailListRate({
            dataSource: item.children ?? [],
            totalTargetValue: childrenTotalValue,
          });
          return {
            ...item,
            children: newChildren,
          };
        }
        // targetManualInput为true，表示部门手动输入了值，此时不需要重新计算部门的目标值
        return item;
      }

      // 说明改动的是月份目标值，这时候月份的占比是最新的
      // 根据情况判断是否需要更新部门的月份目标值
      const manualInputKeyName =
        `${key}TargetManualInput` as keyof StockSaleTargetCreateDetailFormValue;
      if (!item[manualInputKeyName]) {
        // 计算月份对应值合计
        const childrenMonthTotalValue = retainNumberTwoDecimal(
          item.children.reduce((totalValue, child) => {
            return (
              totalValue +
              Number(
                (child[
                  targetKeyName as keyof StockSaleTargetCreateDetailFormValue
                ] as number) ?? zeroNumber,
              )
            );
          }, zeroNumber) ?? zeroNumber,
        );
        (item[
          targetKeyName as keyof StockSaleTargetCreateDetailFormValue
        ] as number) = childrenMonthTotalValue;
      }
      // 判断是否需要更新店铺的全年目标值
      if (!record?.yearTargetManualInput) {
        // 计算月份目标合计值
        const monthTotalValue = retainNumberTwoDecimal(
          MONTHS_EN_LIST.slice(0, -1).reduce((totalMonthValue, monthName) => {
            const monthTargetValue = record?.[
              `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
            ] as number;
            return totalMonthValue + (monthTargetValue ?? zeroNumber);
          }, zeroNumber) ?? zeroNumber,
        );
        // 将monthTotalValue赋值给部门下对应店铺的yearTargetValue
        const newChildren = item.children.map((child) => {
          if (child.uid === record?.uid) {
            child.yearTargetValue = monthTotalValue;
            child.targetValue = monthTotalValue;
            child.yearAwaitDistributionAmount = zeroNumber;
          }
          return child;
        });
        // 重新根据店铺目标的合计值来计算部门的目标值
        // 如果部门没有手动输入值，才需要重新计算部门的目标值
        if (!item.yearTargetManualInput) {
          const childrenTargetTotalValue = retainNumberTwoDecimal(
            newChildren?.reduce((totalValue, child) => {
              return totalValue + Number(child.yearTargetValue ?? zeroNumber);
            }, zeroNumber) ?? zeroNumber,
          );
          item.yearTargetValue = childrenTargetTotalValue;
          item.targetValue = childrenTargetTotalValue;
          // 更新部门的新目标值后，需要重新计算部门下店铺的占比
          const newRateChildren = handleGetDetailListRate({
            dataSource: newChildren ?? [],
            totalTargetValue: childrenTargetTotalValue,
          });
          return {
            ...item,
            children: newRateChildren,
          };
        }
        return {
          ...item,
          children: newChildren,
        };
      }

      // targetManualInput为true，表示部门手动输入了值，此时不需要重新计算部门的目标值
      return item;
    }

    if (item.uid !== record?.uid) {
      // 如果编辑的不是当前部门，则不需要做任何处理
      return item;
    }

    // isDeptShop为false说明改动的是部门的相关目标值
    // 根据情况判断是否需要计算部门的全年目标值
    if (!item?.yearTargetManualInput) {
      // 部门没有手动输入值，先判断部门的年目标是否等于子店铺的合计，
      // 等于说明年度目标是自动算的，这时不需要再重新计算部门的目标值
      // 计算子店铺的合计值
      const childrenTotalValue = retainNumberTwoDecimal(
        item.children?.reduce((totalValue, child) => {
          return totalValue + Number(child.yearTargetValue ?? zeroNumber);
        }, zeroNumber) ?? zeroNumber,
      );
      // 判断部门的目标值等于子店铺的合计值
      const deptIsEqualChildrenTotalValue =
        Number(item.yearTargetValue ?? zeroNumber) === childrenTotalValue;

      // 如果部门的目标值不等于子店铺的合计值，则重新计算部门的目标值
      if (!deptIsEqualChildrenTotalValue) {
        // 计算月份目标合计值
        const monthTotalValue = retainNumberTwoDecimal(
          MONTHS_EN_LIST.slice(0, -1).reduce((totalMonthValue, monthName) => {
            const monthTargetValue = item?.[
              `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
            ] as number;
            return totalMonthValue + (monthTargetValue ?? zeroNumber);
          }, zeroNumber) ?? zeroNumber,
        );
        item.yearTargetValue = monthTotalValue;
        item.targetValue = monthTotalValue;
        item.yearAwaitDistributionAmount = zeroNumber;
      }
    }

    const newChildren = handleGetDetailListRate({
      dataSource: item.children ?? [],
      totalTargetValue: item.yearTargetValue ?? zeroNumber,
    });

    return {
      ...item,
      children: newChildren,
    };
  });

  // 统一处理部门的待分配额度
  const newAwaitDetailList = newDetailList.map((item) => {
    // 计算当前部门的月份合计值
    const currentMonthTotalValue = retainNumberTwoDecimal(
      MONTHS_EN_LIST.slice(0, -1).reduce((totalMonthValue, monthName) => {
        const monthTargetValue = item?.[
          `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
        ] as number;
        return totalMonthValue + (monthTargetValue ?? zeroNumber);
      }, zeroNumber) ?? zeroNumber,
    );
    const newYearAwaitDistributionAmount = retainNumberTwoDecimal(
      (item.yearTargetValue ?? zeroNumber) - currentMonthTotalValue,
    );

    return {
      ...item,
      yearAwaitDistributionAmount: newYearAwaitDistributionAmount,
    };
  });

  return handleGetDetailListRate({
    dataSource: newAwaitDetailList,
    totalTargetValue: totalTargetValue ?? zeroNumber,
  });
};

/**
 * 重新计算detailList的占比，并且会根据情况处理尾差。
 * 1、主要是处理无子集的情况，所以不会处理children的情况；
 * 2、只有当dataSource中每一项都存在目标值，并且所有项的目标合计值等于totalTargetValue时，才会处理尾差
 */
export const handleGetDetailListRate = (options: {
  dataSource: StockSaleTargetCreateDetailFormValue[];
  totalTargetValue: number;
}) => {
  const { dataSource, totalTargetValue } = options;
  const detailList = cloneDeep(dataSource);
  if (!detailList?.length) {
    return detailList;
  }

  const newDetailList = detailList.map((item) => {
    if ('yearTargetValue' in item) {
      const newTarget = getRate(
        item.yearTargetValue ?? zeroNumber,
        totalTargetValue,
      );
      const yearItem = {
        ...item,
        yearTargetRate: newTarget,
        targetRate: newTarget,
      };
      // 处理每个月的占比
      MONTHS_EN_LIST.slice(0, -1).forEach((monthName) => {
        const monthTargetValue = yearItem[
          `${monthName}TargetValue` as keyof StockSaleTargetCreateDetailFormValue
        ] as number;
        const monthRateKey =
          `${monthName}TargetRate` as keyof StockSaleTargetCreateDetailFormValue;
        const newMonthRate = getRate(
          monthTargetValue ?? zeroNumber,
          item.yearTargetValue ?? zeroNumber,
        );
        (yearItem[monthRateKey] as number) = newMonthRate;
      });
      return yearItem;
    }
    return {
      ...item,
      targetRate: getRate(item.targetValue ?? zeroNumber, totalTargetValue),
    };
  });

  // 计算目标值合计
  const detailListTotalTargetValue = newDetailList.reduce(
    (totalValue, item) => {
      if ('month' in item) {
        if (item.month?.includes('小计')) {
          return totalValue;
        }
        return totalValue + Number(item.targetValue ?? zeroNumber);
      }
      if ('yearTargetValue' in item) {
        return totalValue + Number(item.yearTargetValue ?? zeroNumber);
      }
      if ('targetValue' in item) {
        return totalValue + Number(item.targetValue ?? zeroNumber);
      }
      return totalValue;
    },
    zeroNumber,
  );
  // 是否每个目标都有值
  const isAllTargetValue = newDetailList.every((item) => {
    if ('yearTargetValue' in item) {
      return item.yearTargetValue !== undefined;
    }
    return item.targetValue !== undefined;
  });
  if (!(detailListTotalTargetValue === totalTargetValue && isAllTargetValue)) {
    return newDetailList;
  }

  // 合计值一样才处理尾差
  return handleFormatDetailListRateTail({
    detailList: newDetailList,
  });
};

/** 获取公司只分解到月时的summaryData */
export const getCompanyMonthSummaryData = (
  detailList: StockSaleTargetCreateDetailFormValue[],
) => {
  const summaryTargetValue = retainNumberTwoDecimal(
    detailList.reduce((totalValue, item) => {
      if (item.month?.includes('小计')) {
        return totalValue;
      }
      return totalValue + Number(item.targetValue ?? zeroNumber);
    }, zeroNumber),
  );
  const summaryTargetRate = retainNumberTwoDecimal(
    detailList.reduce((totalValue, item) => {
      if (item.month?.includes('小计')) {
        return totalValue;
      }
      return totalValue + Number(item.targetRate ?? zeroNumber);
    }, zeroNumber),
  );
  return {
    targetValue: summaryTargetValue.toFixed(AMOUNT_DECIMALS),
    targetRate: summaryTargetRate.toFixed(AMOUNT_DECIMALS),
  };
};
