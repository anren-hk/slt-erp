import {
  Flex,
  Table,
  Tag,
  TypographyV2,
  type TableColumnType,
} from '@slt/base-ui';
import type { SkuMultiSupplierInfo } from './type';

export type ViewSkuMultiSupplierInfo = Omit<
  SkuMultiSupplierInfo,
  'supplier'
> & {
  supplierId?: string;
  supplierName?: string;
};

export const ViewMultiSupplierTable = ({
  list,
}: {
  list: ViewSkuMultiSupplierInfo[];
}) => {
  const columns: TableColumnType<ViewSkuMultiSupplierInfo>[] = [
    {
      title: '供应商',
      key: 'supplierName',
      width: 200,
      render: (text: string, record) => {
        if (record.preset) {
          return (
            <Flex className="w-full">
              <Tag color="blue">默认</Tag>
              <TypographyV2.Text
                wrapClassName="flex !w-0 flex-1"
                className="line-clamp-1"
                title={text}
              >
                {text}
              </TypographyV2.Text>
            </Flex>
          );
        }

        return text;
      },
    },
    {
      title: '供应商规格编码',
      key: 'supplierSkuNo',
      width: 200,
    },
    {
      title: '供应商商品编码',
      key: 'supplierSpuNo',
      width: 200,
    },
    {
      title: '备注',
      key: 'supplierRemark',
      width: 300,
    },
  ];

  return (
    <Table
      id="1761796003321"
      resizableHeader={false}
      columnsSetting={false}
      pagination={false}
      scroll={{
        y: 300,
      }}
      columns={columns}
      dataSource={list}
      rowKey="supplierId"
    />
  );
};
