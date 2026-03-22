import { isNil } from 'lodash-es';
import { createStyles } from 'antd-style';
import {
  Flex,
  Spin,
  Steps,
  Tabs,
  Tag,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import {
  useLogisticsDetail,
  type LogisticsDetailProps,
} from './useLogisticsDetail';

enum LogisticsStatusEnum {
  '无轨迹' = 0,
  '待揽收' = 1,
  '已揽收' = 2,
  '运输中' = 3,
  '待取件' = 4,
  '已签收' = 5,
  '异常' = 6,
}

const LogisticsStatusColor = {
  [LogisticsStatusEnum['无轨迹']]: 'default',
  [LogisticsStatusEnum['待揽收']]: 'warning',
  [LogisticsStatusEnum['已揽收']]: 'volcano',
  [LogisticsStatusEnum['运输中']]: 'processing',
  [LogisticsStatusEnum['待取件']]: 'cyan',
  [LogisticsStatusEnum['已签收']]: 'success',
  [LogisticsStatusEnum['异常']]: 'error',
};

export const LogisticsDetailContent = (props: LogisticsDetailProps) => {
  const {
    logisticsNo,
    activeKey,
    isLoading,
    logisticsTraceList,
    currentLogisticsTrace,
    logisticsTraceSteps,
    onTabsChange,
    handleLinkQuery,
  } = useLogisticsDetail(props);

  const { styles } = useStyles();

  return isLoading ? (
    <Spin
      spinning={isLoading}
      className="flex h-full w-full items-center justify-center"
    />
  ) : (
    <Flex vertical className="h-full overflow-hidden">
      <Tabs
        activeKey={activeKey}
        items={logisticsTraceList}
        onChange={onTabsChange}
        tabBarExtraContent={{
          right: (
            <Typography.Link onClick={handleLinkQuery}>
              百度查询
            </Typography.Link>
          ),
        }}
      />
      <Flex vertical gap={8}>
        <Flex>
          物流公司：
          <TypographyV2.Text
            wrapClassName="!w-auto"
            className="text-text-secondary"
          >
            {currentLogisticsTrace?.logisticsCompanyName || '-'}
          </TypographyV2.Text>
        </Flex>
        <Flex>
          快递单号：
          <Flex className="flex-1">
            <TypographyV2.Text
              copyable
              wrapClassName="!w-auto"
              className="text-text-secondary"
            >
              {currentLogisticsTrace?.logisticsNo || logisticsNo || '-'}
            </TypographyV2.Text>
            {!isNil(currentLogisticsTrace?.traceState) ? (
              <Tag
                color={
                  LogisticsStatusColor[
                    currentLogisticsTrace?.traceState as keyof typeof LogisticsStatusColor
                  ]
                }
                className="ml-sm leading-[18px]"
              >
                {LogisticsStatusEnum[currentLogisticsTrace?.traceState]}
              </Tag>
            ) : (
              <Tag color="default" className="ml-sm leading-[18px]">
                无轨迹
              </Tag>
            )}
          </Flex>
        </Flex>
        <Flex>
          发货时间：
          <TypographyV2.Text
            wrapClassName="!w-auto"
            className="text-text-secondary"
          >
            {currentLogisticsTrace?.deliveryTime || '-'}
          </TypographyV2.Text>
        </Flex>
        <Flex>物流轨迹：{!logisticsTraceSteps?.length ? '-' : null}</Flex>
      </Flex>
      {logisticsTraceSteps?.length ? (
        <Flex className="flex-1 overflow-auto pl-[60px]">
          <Steps
            progressDot
            direction="vertical"
            current={0}
            size="small"
            items={logisticsTraceSteps}
            className={styles.customSteps}
          />
        </Flex>
      ) : null}
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => ({
  customSteps: css`
    .ant-steps-item {
      flex: unset !important;
    }
  `,
}));
