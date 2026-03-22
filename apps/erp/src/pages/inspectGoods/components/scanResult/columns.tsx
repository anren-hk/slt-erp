import { Flex, Image, Typography, type TableColumnType } from '@slt/base-ui';
import type { SaleOrderInspectMatchOrderSkuListDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';

export const getColumns = () => {
  return [
    {
      key: 'index',
      title: '序号',
      width: 60,
      render: (_, _record, index) => index + 1,
    },
    {
      key: 'num',
      title: '已验/总数',
      render: (_, record) => {
        const { number = 0, inspectedNum = 0 } = record;
        const allInspected = !!number && number === inspectedNum;
        return (
          <span
            className={`text-[20px] ${allInspected ? 'text-success' : 'text-error'}`}
          >
            {inspectedNum}/{number}
          </span>
        );
      },
    },
    {
      key: 'skuNo',
      title: '规格编码',
      width: 200,
    },
    {
      key: 'skuImgUlr',
      title: '图片',
      width: 60,
      render: (text) => {
        return text ? (
          <Image src={text} width={40} className="rounded-[4px]" />
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      key: 'goodsInfo',
      title: '商品信息',
      width: 200,
      render: (_, record) => {
        const { spuName = '', spuNo = '', skuName = '' } = record;
        return (
          <Flex vertical>
            <Typography.Text>商品名称：{spuName}</Typography.Text>
            <Typography.Text>商品编码：{spuNo}</Typography.Text>
            <Typography.Text>商品规格：{skuName}</Typography.Text>
          </Flex>
        );
      },
    },
  ] as TableColumnType<SaleOrderInspectMatchOrderSkuListDTO>[];
};
