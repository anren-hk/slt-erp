import { Flex, Table, Typography, type TableColumnType } from '@slt/base-ui';
import type { DistributionOnlineItem } from '@slt/services';
import { useMemo } from 'react';

const formatDataSource = (data: DistributionOnlineItem[]) => {
  return data.reduce((result: DistributionOnlineItem[], current) => {
    const firstIndex = result.findIndex((item) => item.id === current.id);

    if (firstIndex === -1) {
      // 如果是新的id,添加到末尾
      result.push(current);
    } else {
      // 如果是已存在的id,插入到该id的最后一个位置，且distributionSkuId未在result中
      let lastIndex = firstIndex;
      while (
        lastIndex + 1 < result.length &&
        result[lastIndex + 1].id === current.id
      ) {
        lastIndex++;
      }

      if (
        !result.some(
          (item) => item.distributionSkuId === current.distributionSkuId,
        )
      ) {
        result.splice(lastIndex + 1, 0, current);
      }
    }
    return result;
  }, []);
};

interface Props {
  data: DistributionOnlineItem[];
}

export const CompleteInfoTable = (props: Props) => {
  const { data } = props;

  const dataSource = useMemo(() => formatDataSource(data), [data]);

  // 计算每行对应的序号
  const rowNumbers = useMemo(() => {
    const numbers: Record<string, number> = {};
    let currentNumber = 1;

    return dataSource.map((item) => {
      if (!numbers[item.id]) {
        numbers[item.id] = currentNumber++;
      }
      return numbers[item.id];
    });
  }, [dataSource]);

  const columns: TableColumnType<DistributionOnlineItem>[] = [
    {
      key: 'rowIndex',
      title: '序号',
      width: 60,
      align: 'center',
      render: (_, record, index) => {
        const prevRow = dataSource[index - 1];
        // 只在每组第一行显示序号
        return prevRow?.id !== record.id ? rowNumbers[index] : null;
      },
      onCell: (record, index = 0) => {
        const prevRow = dataSource[index - 1];
        const nextRow = dataSource[index + 1];

        if (prevRow?.id === record.id) {
          return {
            rowSpan: 0,
          };
        }

        let rowSpan = 1;

        if (nextRow?.id === record.id) {
          let count = 1;
          for (let i = index + 1; i < dataSource.length; i++) {
            if (dataSource[i]?.id === record.id) {
              count++;
            } else {
              break;
            }
          }

          rowSpan = count;
        }

        return {
          rowSpan,
        };
      },
    },
    {
      key: 'distributionSpu',
      title: '商品信息',
      render: (_, record) => {
        return (
          <Flex vertical className="w-full">
            <Flex>
              <Typography.Text className="flex-none">编码：</Typography.Text>
              <Typography.Text
                className="line-clamp-1"
                title={record.distributionSpuCode ?? '-'}
              >
                {record.distributionSpuCode ?? '-'}
              </Typography.Text>
            </Flex>
            <Flex>
              <Typography.Text className="flex-none">名称：</Typography.Text>
              <Typography.Text
                className="line-clamp-1"
                title={record.distributionSpuName ?? '-'}
              >
                {record.distributionSpuName ?? '-'}
              </Typography.Text>
            </Flex>
          </Flex>
        );
      },
      onCell: (record, index = 0) => {
        const prevRow = dataSource[index - 1];
        const nextRow = dataSource[index + 1];

        if (prevRow?.id === record.id) {
          return {
            rowSpan: 0,
          };
        }

        let rowSpan = 1;

        if (nextRow?.id === record.id) {
          let count = 1;
          for (let i = index + 1; i < dataSource.length; i++) {
            if (dataSource[i]?.id === record.id) {
              count++;
            } else {
              break;
            }
          }

          rowSpan = count;
        }

        return {
          rowSpan,
        };
      },
    },
    {
      key: 'distributionSku',
      title: '规格信息',
      render: (_, record) => {
        return (
          <Flex vertical className="w-full">
            <Flex>
              <Typography.Text className="flex-none">编码：</Typography.Text>
              <Typography.Text
                className="line-clamp-1"
                title={record.distributionSkuCode ?? '-'}
              >
                {record.distributionSkuCode ?? '-'}
              </Typography.Text>
            </Flex>
            <Flex>
              <Typography.Text className="flex-none">名称：</Typography.Text>
              <Typography.Text
                className="line-clamp-1"
                title={record.distributionSkuName ?? '-'}
              >
                {record.distributionSkuName ?? '-'}
              </Typography.Text>
            </Flex>
          </Flex>
        );
      },
    },
    {
      key: 'pricingPrice',
      title: '定价（元）',
      width: 'number',
    },
    {
      key: 'stock',
      title: '库存',
      width: 'number',
    },
    {
      key: 'costPrice',
      title: '成本价（元）',
      width: 'number',
    },
    {
      key: 'basicDistributionPrice',
      title: '基础分销价（元）',
      width: 120,
    },
    {
      key: 'extensionPriceBOS',
      title: '1~5等级分销价（元）',
      render: (_, record) => {
        return (
          record?.extensionPriceBOS
            ?.map((item) => item.extensionValue ?? '-')
            .join('、') ?? '-'
        );
      },
    },
  ];

  return (
    <Table
      id="1734156559444"
      className="h-full w-full overflow-y-auto"
      resizableHeader={false}
      columnsSetting={false}
      columns={columns}
      dataSource={dataSource}
      pagination={false}
      scroll={{ x: 'fit-content', y: 200 }}
    />
  );
};
