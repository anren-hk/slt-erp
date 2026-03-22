import type { ShopListDTO } from '@/hooks/useShopList';
import {
  Flex,
  GoodsImage,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { basicQueryPlatformMapping } from '@slt/services';
import { EnableOptions, PLACEHOLDER } from '@slt/utils';
import { AuthStatusTagColor } from '../addShopModal/constants';
import { isNil } from 'lodash-es';

export const defaultSearchColumns: QueryFormListItem[] = [
  {
    type: 'input',
    formItemProps: {
      label: '店铺名称',
      name: 'shopName',
    },
    fieldProps: {
      maxLength: 100,
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '平台类型',
      name: 'platformTypes',
    },
    fieldProps: {
      allowClear: true,
      request: basicQueryPlatformMapping,
      fieldNames: {
        label: 'desc',
        value: 'value',
      },
      mode: 'multiple',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '启用状态',
      name: 'enable',
    },
    fieldProps: {
      options: EnableOptions,
    },
  },
];

export const defaultTableColumns: BizTableColumnType<ShopListDTO>[] = [
  {
    title: '店铺名称',
    dataIndex: 'shopName',
    key: 'shopName',
  },
  {
    title: '平台类型',
    dataIndex: 'platformLogoUrl',
    key: 'platformLogoUrl',
    render: (val: string, record) => {
      const { platformTypeDesc } = record;
      return (
        <Flex align="center">
          <GoodsImage size="small" src={val} />
          <span className="ml-xxs">{platformTypeDesc}</span>
        </Flex>
      );
    },
  },
  {
    title: '店铺简称',
    dataIndex: 'shortName',
    key: 'shortName',
  },
  {
    title: '平台店铺名称',
    dataIndex: 'extShopName',
    key: 'extShopName',
  },
  {
    width: 'action',
    title: '平台店铺账号/ID',
    dataIndex: 'extShopId',
    key: 'extShopId',
  },
  {
    title: '状态',
    dataIndex: 'enable',
    key: 'enable',
    render: (val) => {
      if (isNil(val)) {
        return PLACEHOLDER;
      }
      return val === 1 ? (
        <Typography.Text>启用</Typography.Text>
      ) : (
        <Typography.Text>停用</Typography.Text>
      );
    },
  },
];
