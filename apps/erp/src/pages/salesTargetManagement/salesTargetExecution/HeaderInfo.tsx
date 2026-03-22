import { Flex, Tag, Typography } from '@slt/base-ui';
import {
  getAssessIndexName,
  getAssessmentDimensionName,
  getAssessTypeName,
  getExecuteStatusTagColor,
} from '../utils';
import {
  AssessmentDimensionEnumObj,
  type StockSaleTargetExecuteInfo,
} from '../types';
import clsx from 'clsx';
import { DEFAULT_AMOUNT } from '@slt/utils';

type HeaderInfoProps = {
  targetExecutionInfo?: StockSaleTargetExecuteInfo;
};

const HeaderInfoItem = (props: { title: string; value: string }) => {
  const { title, value } = props;
  return (
    <Typography.Text className="mr-xl text-base">
      <Typography.Text className="mr-xxs text-base text-text-secondary">
        {title}：
      </Typography.Text>
      {value}
    </Typography.Text>
  );
};

const StatisticsItem = (props: {
  title: string;
  value: string | React.ReactNode;
  valueIcon?: React.ReactNode;
  valueClassName?: React.HTMLAttributes<HTMLElement>['className'];
}) => {
  const { title, value, valueIcon, valueClassName } = props;
  return (
    <Flex vertical align="center" justify="center">
      <Flex align="center" justify="center">
        {valueIcon}
        <Typography.Text
          className={clsx('text-lg font-strong', valueClassName)}
        >
          {value}
        </Typography.Text>
      </Flex>
      <Typography.Text className="mt-xs text-text-secondary">
        {title}
      </Typography.Text>
    </Flex>
  );
};

/** 根据考核维度获取HeaderInfoItem */
const getHeaderInfoItemByAssessDimension = (options: {
  assessDimension?: number;
  decomposeDept?: boolean;
  decomposeShop?: boolean;
}) => {
  const { assessDimension, decomposeDept, decomposeShop } = options;
  switch (assessDimension) {
    case AssessmentDimensionEnumObj.公司:
      return (
        <>
          <HeaderInfoItem
            title="分解到部门"
            value={decomposeDept ? '开启' : '关闭'}
          />
          <HeaderInfoItem
            title="分解到店铺"
            value={decomposeShop ? '开启' : '关闭'}
          />
        </>
      );
    case AssessmentDimensionEnumObj.部门:
      return (
        <HeaderInfoItem
          title="分解到店铺"
          value={decomposeShop ? '开启' : '关闭'}
        />
      );
    default:
      return null;
  }
};

const StatusTag = (props: { targetStatus?: number }) => {
  const { targetStatus } = props;
  const tagInfo = getExecuteStatusTagColor(targetStatus);
  if (!tagInfo) {
    return null;
  }

  const { text, tagColor } = tagInfo;
  return <Tag color={tagColor}>{text}</Tag>;
};

export const HeaderInfo = (props: HeaderInfoProps) => {
  const { targetExecutionInfo } = props;

  if (!targetExecutionInfo) {
    return null;
  }

  const assessDimensionValue = getAssessmentDimensionName(
    targetExecutionInfo?.assessDimension,
  );
  // 考核时间方式的值
  const assessTypeValue = getAssessTypeName(targetExecutionInfo?.assessType);
  const assessIndexValue = getAssessIndexName(targetExecutionInfo?.assessIndex);

  /** 是否分解到月 */
  const isDecomposeMonth = targetExecutionInfo?.decomposeMonth;

  return (
    <Flex className="px-sm pt-sm">
      <Flex vertical className="pr-lg">
        <Flex>
          <Typography.Text className="mr-xs text-lg font-strong">
            {targetExecutionInfo?.targetName ?? ''}
          </Typography.Text>
          <StatusTag targetStatus={targetExecutionInfo?.targetStatus} />
        </Flex>
        <Typography.Text className="mt-sm w-full">
          <HeaderInfoItem
            title="考核时间方式"
            value={`${assessTypeValue} ${targetExecutionInfo?.timeRange ?? ''}`}
          />
          <HeaderInfoItem title="考核指标" value={assessIndexValue} />
          <HeaderInfoItem title="考核维度" value={assessDimensionValue} />
          {getHeaderInfoItemByAssessDimension({
            assessDimension: targetExecutionInfo?.assessDimension,
            decomposeDept: !!targetExecutionInfo?.decomposeDept,
            decomposeShop: !!targetExecutionInfo?.decomposeShop,
          })}
          {assessTypeValue === '按年' ? (
            <HeaderInfoItem
              title="分解到月"
              value={isDecomposeMonth ? '开启' : '关闭'}
            />
          ) : null}
        </Typography.Text>
      </Flex>
      <Flex
        className="min-w-[556px] border-l border-l-fill-secondary pl-lg"
        justify="space-between"
      >
        <StatisticsItem title="目标" value={targetExecutionInfo?.totalTarget} />
        <StatisticsItem
          title="已完成"
          value={targetExecutionInfo?.finished ?? DEFAULT_AMOUNT}
        />
        <StatisticsItem
          title="目标差额"
          value={targetExecutionInfo?.unfinished ?? DEFAULT_AMOUNT}
          valueIcon={<Tag color="red">差</Tag>}
          valueClassName="text-error"
        />
        <StatisticsItem
          title="完成率（%）"
          value={targetExecutionInfo?.completeRate ?? DEFAULT_AMOUNT}
        />
      </Flex>
    </Flex>
  );
};
