import {
  AddShopModal,
  AuthStatusTagColor,
  BasicShopType,
  ShopAuthStatus,
  ShopAuthType,
  ShopType,
} from '@/components/biz';
import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  Flex,
  GoodsImage,
  Switch,
  TableOperationGroup,
  Tag,
  Typography,
} from '@slt/base-ui';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import type { PlatformMappingDTO } from '@slt/services';
import {
  authOptions,
  BillPullAuth,
  enableOptions,
  shopTypeOptions,
} from '../constants';
import { UnBindShopModal } from '../components/UnBindShopModal';
import { routerMap } from '@/router/routerMap';
import { PlatformTypeEnum, SystemLogType } from '@slt/utils';
import type { ShopListDTO } from '@/hooks/useShopList';
import { authIdsMap } from '@/constants/authIds';
import { billPullAuthOptions } from '../constants';
import { BillPullAuthModal } from '../components/billPullAuth/BillPullAuthModal';
import { CancelBillPullAuthModal } from '../components/billPullAuth/CancelBillPullAuthModal';

const billPullPlatformTypes = [
  PlatformTypeEnum.淘宝,
  PlatformTypeEnum.天猫,
  PlatformTypeEnum.淘工厂,
  PlatformTypeEnum.京东,
  PlatformTypeEnum.抖音,
  PlatformTypeEnum.快手,
  PlatformTypeEnum.视频号小店,
];

export const getColumns = (props: {
  /**启用禁用店铺 */
  onEnable: (obj: { id: string; value: boolean }) => Promise<void>;
  /**删除店铺 */
  onDeleteShop: (id: string) => void;
  /**授权 */
  onAuthorize: (id: string, enable: boolean) => void;
  /**订购 */
  onOrderServices: (id: string) => Promise<void>;
  onReload: () => void;
  /***是否是管理员 */
  isAdmin?: boolean;
}): TableColumnType<ShopListDTO>[] => {
  const { onEnable, onReload, onAuthorize, onOrderServices } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '店铺名称',
      dataIndex: 'shopName',
      key: 'shopName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '平台类型',
      dataIndex: 'platformLogoUrl',
      key: 'platformLogoUrl',
      sort: true,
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
      width: ColumnWidth.Action,
      title: '店铺简称',
      dataIndex: 'shortName',
      key: 'shortName',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '平台店铺名称',
      dataIndex: 'extShopName',
      key: 'extShopName',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '平台店铺账号/ID',
      dataIndex: 'extShopId',
      key: 'extShopId',
      sort: true,
    },
    {
      width: 'common',
      title: '授权状态',
      dataIndex: 'extStatusDesc',
      key: 'extStatusDesc',
      sort: true,
      render: (val, record) => {
        const { extStatus } = record;
        return (
          <Tag
            color={
              AuthStatusTagColor[extStatus as keyof typeof AuthStatusTagColor]
            }
          >
            {val}
          </Tag>
        );
      },
    },
    {
      width: 'time',
      title: '授权到期时间',
      dataIndex: 'authExpireTime',
      key: 'authExpireTime',
      sort: true,
    },
    {
      width: 'common',
      title: '启用状态',
      dataIndex: 'enable',
      key: 'enable',
      sort: true,
      render: (val, record) => {
        const { id } = record;
        return (
          <Switch
            checked={Boolean(val)}
            onChange={(value) => onEnable({ id, value })}
            enableAuthId="2080"
            disuseAuthId="2081"
          />
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺类型',
      dataIndex: 'shopTypeDesc',
      key: 'shopTypeDesc',
      sort: true,
    },
    {
      title: '账单拉取授权',
      dataIndex: 'platformBillAuthStatus',
      key: 'platformBillAuthStatus',
      render: (val, record) => {
        // 不是可以拉取平台原始账单的 平台店铺，拉取授权列展示'-'
        if (!billPullPlatformTypes.includes(record.platformType)) {
          return '-';
        }
        return (
          <Tag color={val ? 'green' : 'red'}>{val ? '已授权' : '未授权'}</Tag>
        );
      },
      width: ColumnWidth.Remark,
    },
    {
      fixed: 'right',
      width: ColumnWidth.Action,
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { id, shopType, extStatus, enable, authType, platformType } =
          record;
        const basicShopType =
          ShopType.ExpressShop === shopType
            ? BasicShopType.ExpressShop
            : BasicShopType.SimpleShop;
        const isOfflineShop = shopType === ShopType.OfflineShop;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddShopModal
                    authId="174"
                    id={id}
                    basicShopType={basicShopType}
                    isOfflineShop={isOfflineShop}
                    onReload={onReload}
                  />
                ),
                key: 'add',
                show: true,
                authId: '174',
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      onOrderServices(id);
                    }}
                  >
                    订购
                  </Typography.Link>
                ),
                key: 'order',
                show:
                  shopType === ShopType.OnlineShop &&
                  authType === ShopAuthType.OrderServicesAuth,
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      onAuthorize(id, Boolean(enable));
                    }}
                  >
                    {ShopType.ExpressShop === shopType ? '面单' : ''}
                    授权
                  </Typography.Link>
                ),
                key: 'auth',
                show:
                  extStatus !== ShopAuthStatus.NoNeedAuthorized &&
                  shopType !== ShopType.OfflineShop,
                authId: ShopType.ExpressShop === shopType ? '176' : '175',
              },
              {
                label: (
                  <UnBindShopModal shopId={record.id} onReload={onReload} />
                ),
                key: 'clear',
                show: extStatus === ShopAuthStatus.Authorized,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.shopManagement.name}
                    searchSource={SystemLogType.ERP}
                    id={record.id}
                    tableId="17363042299"
                  />
                ),
                key: 'log',
                show: true,
              },
              {
                label:
                  record.platformBillAuthStatus === BillPullAuth.Authorized ? (
                    <CancelBillPullAuthModal
                      onReload={onReload}
                      shop={record}
                    />
                  ) : (
                    <BillPullAuthModal onReload={onReload} shop={record} />
                  ),
                key: 'billPullAuth',
                show:
                  billPullPlatformTypes.includes(platformType) &&
                  record.extStatus === ShopAuthStatus.Authorized,
                authId: authIdsMap.shopManagement.billPullAuth,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (props: {
  platformMappingList: PlatformMappingDTO[];
}): QueryFormListItem[] => {
  const { platformMappingList } = props;
  return [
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
      type: 'localSearchSelect',
      formItemProps: {
        label: '平台类型',
        name: 'platformTypes',
      },
      fieldProps: {
        options: platformMappingList,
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
        label: '状态',
        name: 'enable',
      },
      fieldProps: {
        options: enableOptions,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '授权状态',
        name: 'extStatuses',
      },
      fieldProps: {
        mode: 'multiple',
        options: authOptions,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '平台店铺账号/ID',
        name: 'extShopId',
        labelCol: { span: 9 },
      },
      fieldProps: {
        maxLength: 100,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '店铺类型',
        name: 'shopType',
      },
      fieldProps: {
        options: shopTypeOptions,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '账单拉取授权',
        name: 'platformBillAuthStatus',
      },
      fieldProps: {
        options: billPullAuthOptions,
      },
    },
    {
      type: 'rangePicker',
      formItemProps: {
        label: '授权到期时间',
        name: 'authExpireTime',
      },
      fieldProps: {
        needMinDate: true,
        showTime: true,
        placeholder: '请选择',
        allowClear: true,
        fieldNames: {
          start: 'authExpireTimeStart',
          end: 'authExpireTimeEnd',
        },
      },
    },
  ];
};
