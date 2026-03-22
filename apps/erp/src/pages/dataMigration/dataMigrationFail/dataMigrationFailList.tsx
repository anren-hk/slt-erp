import React, { useMemo, useState } from 'react';
import {
  Typography,
  Flex,
  type TableColumnType,
  msgSuccess,
} from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import type { IFailedMigrationItem } from './dataMigrationFailList.interface';
import { basicGetMigrationFailedList } from '@slt/services';
import { useTabSearchParams } from '@/store/system';

const { Text, Link } = Typography;

const DataMigrationFailList = () => {
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]); // 管理展开的行key
  const searchParams = useTabSearchParams();
  const id = searchParams.get('taskId');
  const moduleName = searchParams.get('module');

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const columns: TableColumnType<IFailedMigrationItem>[] = useMemo(() => {
    return [
      {
        title: '搬移失败明细',
        dataIndex: 'businessNo',
        key: 'businessNo',
        width: 320,
        // render: (details: { code: string; name: string }[], record) => {
        //   const isExpanded = expandedKeys.includes(record.key);
        //   const displayDetails = isExpanded
        //     ? details
        //     : details.slice(0, MAX_DISPLAY_LINES);

        //   return (
        //     <Flex vertical>
        //       {displayDetails.map((item, index) => (
        //         <Text key={index}>
        //           [{item.code}] [{item.name}]
        //         </Text>
        //       ))}
        //       {details.length > MAX_DISPLAY_LINES ? (
        //         <Link onClick={() => toggleExpand(record.key)}>
        //           {isExpanded ? '收起' : '查看全部'}
        //         </Link>
        //       ) : null}
        //     </Flex>
        //   );
        // },
      },
      {
        title: '搬移失败原因',
        dataIndex: 'failedReason',
        key: 'failedReason',
        width: 240,
      },
      {
        title: '操作',
        titleRender: (r) => (
          <Flex gap={4}>
            <Typography.Text className="font-strong" title="批量复制当前页编码">
              {r}
            </Typography.Text>
          </Flex>
        ),
        batchCopy: true,
        key: 'businessNo',
        width: 240,
        render: (_: any, record: IFailedMigrationItem) =>
          record?.businessNo ? (
            <Link
              onClick={() => {
                navigator.clipboard.writeText(record.businessNo);
                msgSuccess('编码已复制到剪贴板');
              }}
            >
              复制编码
            </Link>
          ) : null,
      },
    ];
  }, []);

  return (
    <Flex className="h-full w-full bg-white p-base">
      <BizTable<IFailedMigrationItem, any>
        search={false}
        requestConfig={{
          api: basicGetMigrationFailedList,
          extraParams: {
            taskId: id,
          },
        }}
        table={{
          id: 'failed-migration-table',
          columns: columns,
          rowKey: 'id',
          rowSelection: false,
          wrapperClassName: 'border-gray-300 rounded',
        }}
        toolbar={{
          left: (
            <Flex gap={16}>
              <Text className="text-base font-strong">
                搬移时间： {new Date().toLocaleString()}
              </Text>
              <Text className="text-base font-strong">
                所属模块： 书联通老项目-{moduleName}
              </Text>
            </Flex>
          ),
        }}
      />
    </Flex>
  );
};

export default DataMigrationFailList;
