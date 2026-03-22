import {
  Flex,
  GoodsImage,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { DistributionTypeEnum } from '@slt/utils';

export const tableColumns: Array<TableColumnType<CommonRecord>> = [
  {
    title: '规格图',
    key: 'mainImageUrl',
    width: 60,
    render: (img?: string) => {
      if (!img) {
        return null;
      }

      return <GoodsImage src={img} size="small" />;
    },
  },
  {
    title: '资料编码',
    key: 'code',
    width: 120,
    render: (text: string, record) => {
      if (!text) {
        return null;
      }

      return (
        <Flex title={text} align="center">
          {record.distributionType === DistributionTypeEnum.Distribution ? (
            <Tag color="blue">分销</Tag>
          ) : null}
          <Typography.Text className="line-clamp-1 w-0 flex-1" ellipsis>
            {text}
          </Typography.Text>
        </Flex>
      );
    },
  },
  {
    title: '资料名称',
    key: 'name',
    width: 160,
  },
  {
    title: '规格名称',
    key: 'skuName',
    width: 160,
  },
  {
    title: '规格编码',
    key: 'skuCode',
    width: 120,
  },
  {
    title: '官方类目',
    key: 'category',
    width: 160,
  },
];

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'collection',
    fieldProps: {
      nameOptions: [
        {
          type: 'input',
          formItemProps: {
            label: '快速查询',
            name: 'rolloutSearchKey', // commonQuery
          },
          fieldProps: {
            placeholder: `请输入资料名称/规格名称查询`,
            allowClear: true,
          },
        },
        {
          type: 'batchInput',
          formItemProps: {
            label: '资料编码',
            name: 'materialCodes',
          },
          fieldProps: {
            placeholder: `请输入资料编码`,
            allowClear: true,
            showConfig: false,
          },
        },
        {
          type: 'batchInput',
          formItemProps: {
            label: '规格编码',
            name: 'skuCodes',
          },
          fieldProps: {
            placeholder: '请输入规格编码',
            allowClear: true,
            showConfig: false,
          },
        },
      ],
    },
  },
];
