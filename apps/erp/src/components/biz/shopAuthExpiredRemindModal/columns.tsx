import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  Flex,
  GoodsImage,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { ShopAuthType, ShopType } from '../addShopModal/constants';
import { authIdsMap } from '@/constants/authIds';

export const getColumns = (props: {
  handleOrderService: (id: string) => void;
  handleReAuth: (id: string) => void;
  handleCancelRemind: (id: string) => void;
}): TableColumnType<CommonRecord>[] => {
  const { handleOrderService, handleReAuth, handleCancelRemind } = props;
  return [
    {
      title: '序号',
      key: 'index',
      width: 60,
      render: (value, record, index) => index + 1,
    },
    {
      width: ColumnWidth.Action,
      title: '店铺名称',
      dataIndex: 'shopName',
      key: 'shopName',
    },
    {
      width: ColumnWidth.Remark,
      title: '平台类型',
      dataIndex: 'platformTypeDesc',
      key: 'platformTypeDesc',
      render: (val, record) => {
        const { platformLogoUrl } = record;
        return (
          <Flex align="center">
            {platformLogoUrl ? (
              <GoodsImage size="small" src={platformLogoUrl} />
            ) : null}
            <span className="ml-xxs">{val}</span>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Time,
      title: '授权到期时间',
      dataIndex: 'authExpireTime',
      key: 'authExpireTime',
    },
    {
      width: ColumnWidth.Remark,
      title: '剩余天数',
      dataIndex: 'remainDays',
      key: 'remainDays',
      render: (value) => {
        return Number(value) < 0 ? (
          <Typography.Text className="text-error">已过期</Typography.Text>
        ) : (
          `${value}天`
        );
      },
    },
    {
      fixed: 'right',
      width: ColumnWidth.Action,
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { id, shopType, authType } = record;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleOrderService(id)}>
                    订购服务
                  </Typography.Link>
                ),
                key: '1',
                show:
                  shopType === ShopType.OnlineShop &&
                  authType === ShopAuthType.OrderServicesAuth,
              },
              {
                label: (
                  <Typography.Link onClick={() => handleReAuth(id)}>
                    重新授权
                  </Typography.Link>
                ),
                key: '2',
                show: true,
                authId:
                  ShopType.ExpressShop === shopType
                    ? authIdsMap.shopManagement.expressSheetAuthorize
                    : authIdsMap.shopManagement.authorize,
              },
              {
                label: (
                  <Typography.Link onClick={() => handleCancelRemind(id)}>
                    不再提醒
                  </Typography.Link>
                ),
                key: '3',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};
