import { defaultDateFormat, type CommonRecord } from '@slt/base-utils';
import { QueryCycleEnum, type LevelData, type ProfitTableData } from '../type';
import dayjs from 'dayjs';

/**
 * @Desc: 给树形结构的数据添加层级属性，同时返回不同Level下的数据，同时添加id属性
 * @param {CommonRecord[]} data
 * @param {number} level 层级
 * @param {CommonRecord} levelData 不同Level下的数据
 * @return {CommonRecord} 不同Level下的数据
 */
export const addLevelToDataItems = (
  data: ProfitTableData,
  level = 0,
  levelData: LevelData = {},
) => {
  data.forEach((item) => {
    item.level = level;
    item.id = item.categoryId;
    if (!levelData[level]) {
      levelData[level] = [];
    }

    levelData[level].push(item.id);
    if (item.children) {
      addLevelToDataItems(item.children, level + 1, levelData);
    }
  });

  return levelData;
};

/** 获取project为true的指定字段值 */
export function getCode(
  node: CommonRecord,
  targetKey: string,
  currentCode?: string | number,
): string[] {
  if (!node?.[targetKey] && !node?.children) {
    return [];
  }
  if (currentCode && currentCode !== node?.[targetKey]) {
    return [];
  }
  if (node?.project || node?.isProject) {
    return [node?.[targetKey]];
  }
  if (!node?.children) {
    return [];
  }
  return (node.children as CommonRecord[]).flatMap((child) =>
    getCode(child, targetKey),
  );
}

/**
 * 判断日期字符串是月份还是日期
 * @param dateString 日期字符串，格式为 YYYY-MM 或 YYYY-MM-DD
 * @returns 'month' | 'date' | undefined 分别表示月份、日期或无效格式
 */
export const checkDateType = (
  dateTypeValue: QueryCycleEnum,
): 'month' | 'date' | undefined => {
  if (dateTypeValue === QueryCycleEnum.月) {
    return 'month';
  } else if (dateTypeValue === QueryCycleEnum.日) {
    return 'date';
  }
  return;
};

/** 获取日期范围 */
export const getDateRange = (
  dateString: string,
  dateTypeValue: QueryCycleEnum,
) => {
  const dateType = checkDateType(dateTypeValue);
  if (!dateType) {
    return [];
  }

  let startTime;
  let endTime;
  if (dateType === 'month') {
    startTime = dayjs(dateString)
      .startOf('month')
      .format(defaultDateFormat.day);
    endTime = dayjs(dateString).endOf('month').format(defaultDateFormat.day);
    return [startTime, endTime];
  }

  startTime = dayjs(dateString)
    .startOf('day')
    .format(defaultDateFormat.startTime);
  endTime = dayjs(dateString).endOf('day').format(defaultDateFormat.lastTime);
  return [startTime, endTime];
};
