import { useCallback, useMemo } from 'react';
import {
  Badge,
  Button,
  Flex,
  GoodsImage,
  Modal,
  msgSuccess,
  Popover,
  Table,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicQueryAuthorizeUrl,
  basicQuerySubscriptionUrl,
  basicShopCancelNotify,
  basicShopOverdueQuery,
  type BasicShopOverdueQueryDTO,
} from '@slt/services';
import { ShopAuthType, ShopType } from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';

/**授权即将过期/已过期店铺 */
export const AuthorizeExpiredShopList = () => {
  const { data, reload, isLoading } = useQuery(basicShopOverdueQuery());

  const { mutate: querySubscriptionUrl } = useMutation(
    basicQuerySubscriptionUrl,
  );
  const { mutate: queryAuthorizeUrl } = useMutation(basicQueryAuthorizeUrl);
  const { mutate: cancelNotify } = useMutation(basicShopCancelNotify);

  /**是否存在授权到期时间-当前时间小于等于7天，且要提醒的店铺 */
  const dataSource = useMemo(() => {
    return data?.filter((item) => {
      const { remainDays, overdueRemind } = item;
      return remainDays <= 7 && overdueRemind;
    });
  }, [data]);

  /**订购服务 */
  const handleOrderService = useCallback(
    async (id: string) => {
      if (id) {
        const { data } = await querySubscriptionUrl(id);
        if (data) {
          window.open(data);
        }
      }
    },
    [querySubscriptionUrl],
  );

  /**重新授权 */
  const handleReAuth = useCallback(
    async (id: string) => {
      if (id) {
        const { data } = await queryAuthorizeUrl(id);
        if (data) {
          window.open(data);
        }
      }
    },
    [queryAuthorizeUrl],
  );

  /**不再提醒 */
  const handleCancelRemind = useCallback(
    (id: string) => {
      if (id) {
        Modal.confirm({
          title: '提示',
          content: '确认不再提醒吗？',
          onOk: async () => {
            const res = await cancelNotify(id);
            if (res.success && res.data) {
              msgSuccess('操作成功');
              void reload();
            }
          },
        });
      }
    },
    [cancelNotify, reload],
  );

  const columns = useMemo((): TableColumnType<BasicShopOverdueQueryDTO>[] => {
    return [
      {
        title: '序号',
        key: 'index',
        width: 60,
        render: (value, record, index) => index + 1,
      },
      {
        width: 'remark',
        title: '店铺',
        dataIndex: 'shopName',
        key: 'shopName',
        render: (val, record) => {
          const { platformLogoUrl } = record || {};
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
        width: 'remark',
        title: '授权到期天数',
        dataIndex: 'remainDays',
        key: 'remainDays',
        render: (value) => {
          const remainDays = Math.abs(Number(value));
          return Number(value) < 0 ? (
            <Typography.Text className="text-error">
              已过期{remainDays}天
            </Typography.Text>
          ) : (
            <Typography.Text className="text-warning">
              {remainDays}天后过期
            </Typography.Text>
          );
        },
      },
      {
        fixed: 'right',
        width: 'action',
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
                    ShopType.OnlineShop === (shopType as ShopType) &&
                    ShopAuthType.OrderServicesAuth ===
                      (authType as ShopAuthType),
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
                    ShopType.ExpressShop === (shopType as ShopType)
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
  }, [handleCancelRemind, handleOrderService, handleReAuth]);

  const content = useMemo(() => {
    return (
      <Flex className="w-[520px]">
        <Table
          id="1765522167"
          loading={isLoading}
          columns={columns}
          dataSource={dataSource}
          scroll={{
            y: 300,
          }}
          pagination={false}
        />
      </Flex>
    );
  }, [columns, dataSource, isLoading]);

  return (
    <Popover placement="bottomRight" content={content}>
      <Badge count={dataSource?.length}>
        <Button>授权即将过期/已过期店铺</Button>
      </Badge>
    </Popover>
  );
};
