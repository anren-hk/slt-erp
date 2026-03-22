import {
  CheckCircleFilled,
  CloseCircleFilled,
  Flex,
  Partition,
  AntdTable,
  Typography,
  useDesignToken,
  type TableColumnType,
  managementSystemTheme,
  ConfigProvider,
} from '@slt/base-ui';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { twMerge } from 'tailwind-merge';

type Props<RecordType> = {
  tableId: string;
  successCount?: number;
  failCount?: number;
  totalCount?: number;
  tableColumns: Array<TableColumnType<RecordType>>;
  dataSource?: Array<RecordType>;
  /** 在表格上方展示一些自定义的描述信息 */
  extraContent?: ReactNode;
  /** 自定义头部内容 */
  customizeHeaderContent?: ReactNode;
  showPartitionTitle?: boolean;
  tablePartitionClassName?: string;
};

/**
 * @description 批量操作弹窗统一UI
 * @author anye
 * @date 2023/6/30
 */
export const BatchOperationResContent = <
  RecordType extends Record<string, unknown>,
>(
  props: Props<RecordType>,
) => {
  const {
    tableId,
    successCount,
    failCount,
    totalCount,
    tableColumns,
    dataSource,
    extraContent,
    customizeHeaderContent,
    showPartitionTitle = true,
    tablePartitionClassName,
  } = props;

  const token = useDesignToken();

  const allFailed = useMemo(() => {
    if (successCount !== undefined && successCount <= 0) {
      return true;
    }
    return (failCount ?? 0) === totalCount;
  }, [failCount, successCount, totalCount]);

  // NOTICE: batchOperationConfirm中是使用Modal.confirm调起的弹
  // 没有获取到mainLayout里面的ConfigProvider的theme配置
  // 但是也按照https://ant.design/components/modal-cn#%E4%B8%BA%E4%BB%80%E4%B9%88-modal-%E6%96%B9%E6%B3%95%E4%B8%8D%E8%83%BD%E8%8E%B7%E5%8F%96-contextredux%E7%9A%84%E5%86%85%E5%AE%B9%E5%92%8C-configprovider-localeprefixclstheme-%E7%AD%89%E9%85%8D%E7%BD%AE
  // 放置了contextHolder(弘一做全局notification轮训提示加的)依然没有生效
  // 故先再包裹一层ConfigProvider
  return (
    <ConfigProvider theme={managementSystemTheme}>
      <Flex vertical>
        {customizeHeaderContent ? (
          customizeHeaderContent
        ) : (
          <Flex
            className="mb-xs border-y border-solid border-border-secondary px-lg py-xs"
            vertical={false}
            gap={32}
          >
            <Flex vertical={false} gap={8}>
              <CheckCircleFilled
                className="text-xl text-success"
                twoToneColor={token.colorSuccess}
              />
              <Typography.Text className="text-lg text-success">
                成功：{successCount || 0}
              </Typography.Text>
            </Flex>
            <Flex vertical={false} gap={8}>
              <CloseCircleFilled
                className="text-xl text-error"
                twoToneColor={token.colorError}
              />
              <Typography.Text className="text-lg text-error">
                失败：{failCount || 0}
              </Typography.Text>
            </Flex>
          </Flex>
        )}
        <Flex className="px-lg" vertical>
          {extraContent}
          {dataSource && dataSource?.length > 0 ? (
            <Partition
              className={twMerge('!px-0', tablePartitionClassName)}
              title={showPartitionTitle ? '失败列表' : null}
            >
              <AntdTable
                id={tableId}
                columns={tableColumns}
                dataSource={dataSource}
                size="small"
                scroll={{ y: 320 }}
                pagination={false}
              />
            </Partition>
          ) : null}
        </Flex>
      </Flex>
    </ConfigProvider>
  );
};
