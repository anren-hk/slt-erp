import type { TableColumnType } from '@slt/base-ui';
import {
  Flex,
  GoodsImage,
  Typography,
  TableOperationGroup,
  Switch,
  SysTooltip,
  Tag,
  getDateTimeRanges,
} from '@slt/base-ui';
import { routerMap } from '@/router/routerMap';
import { basicQueryShopList, stockSyncBatchUpdate } from '@slt/services';
import { net } from '@slt/net';
import { authIdsMap } from '@/constants/authIds';
import { PLACEHOLDER, YesNoOptions } from '@slt/utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import dayjs from 'dayjs';
import { ShopSelect } from '@/components/biz';
import {
  dateTypeOptions,
  isGroupOptions,
  OnOrCloseOptions,
  saleStatusOptions,
  SuccessOrFailOptions,
} from '../constants';

const { Text } = Typography;

type InventorySyncLogColumns = {
  platformState?: number;
  platformLogoUrl?: string;
  platformItemImage?: string;
  autoSync: boolean;
  platformSkuId: string;
  type?: number;
  distributionType?: number;
  shopId?: string;
};

export const getColumns = (props: {
  onReload?: () => void;
  openTab?: (
    to: string,
    options?: {
      replace?: boolean;
      name?: MainTab['name'];
      search?: MainTab['search'];
      tabSearch?: MainTab['tabSearch'];
      refresh?: MainTab['refresh'];
      canBack?: boolean;
    },
  ) => void;
}): TableColumnType<InventorySyncLogColumns>[] => {
  const { openTab, onReload } = props;
  return [
    {
      width: 'remark',
      title: '在售状态',
      dataIndex: 'platformState',
      key: 'platformState',
      render: (value) => {
        return (
          <Flex align="center">
            <Tag color={value === 1 ? 'green' : 'red'}>
              {value === 1 ? '在售' : '下架'}
            </Tag>
          </Flex>
        );
      },
    },
    {
      width: 'action',
      title: '店铺名称',
      dataIndex: 'siteShopName',
      key: 'siteShopName',
      render: (value, record) => {
        const { platformLogoUrl } = record;
        return (
          <Flex align="center">
            {platformLogoUrl ? (
              <GoodsImage
                src={platformLogoUrl}
                size="small"
                wrapperClassName="mr-xxs"
              />
            ) : null}
            <Typography.Paragraph className="!mb-0">
              {value}
            </Typography.Paragraph>
          </Flex>
        );
      },
    },
    {
      width: 'remark',
      title: '店铺商品名称',
      dataIndex: 'platformItemName',
      key: 'platformItemName',
    },
    {
      width: 'action',
      title: '图片',
      dataIndex: 'platformItemImage',
      key: 'platformItemImage',
      render: (value, record) => {
        const { platformItemImage } = record;
        return (
          <Flex align="center">
            {platformItemImage ? (
              <GoodsImage
                src={platformItemImage}
                size="small"
                wrapperClassName="mr-xxs"
              />
            ) : null}
          </Flex>
        );
      },
    },
    {
      width: 'remark',
      title: '店铺商品ID',
      dataIndex: 'platformItemId',
      key: 'platformItemId',
    },
    {
      width: 'remark',
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
    },
    {
      width: 'remark',
      title: '店铺规格编码',
      dataIndex: 'platformSkuNo',
      key: 'platformSkuNo',
    },
    {
      width: 'remark',
      title: '店铺规格',
      dataIndex: 'platformSkuName',
      key: 'platformSkuName',
    },
    {
      width: 'remark',
      title: '可销库存',
      dataIndex: 'availableStock',
      key: 'availableStock',
    },
    {
      width: 'remark',
      title: '自动同步',
      titleRender: (text: string) => (
        <>
          {text}
          <SysTooltip
            title={
              <div>
                <div>库存同步有3层设置：</div>
                <div>
                  1、
                  <Typography.Link
                    authId={{
                      authId: authIdsMap.goodsInfo.access,
                      authType: 'text',
                    }}
                    onClick={() => {
                      openTab?.(routerMap.goodsInfo.route);
                    }}
                  >
                    商品设置
                  </Typography.Link>
                </div>
                <div>2、店铺商品设置</div>
                <div>
                  3、
                  <Typography.Link
                    authId={{
                      authId: authIdsMap.shopManagement.access,
                      authType: 'text',
                    }}
                    onClick={() => {
                      openTab?.(routerMap.shopManagement.route);
                    }}
                  >
                    店铺设置
                  </Typography.Link>
                </div>
                <div>此处为店铺商品设置，3处设置均需开启才会自动同步库存</div>
              </div>
            }
          />
        </>
      ),
      dataIndex: 'autoSync',
      key: 'autoSync',
      render: (value: boolean, record) => {
        return (
          <Switch
            checked={value || false}
            onChange={async (checked) => {
              await net.fetch(
                stockSyncBatchUpdate({
                  platformSkuIds: [record?.platformSkuId],
                  autoSync: checked,
                }),
              );
              onReload?.();
            }}
          />
        );
      },
    },
    {
      width: 'remark',
      title: '自动上架',
      dataIndex: 'autoCreate',
      key: 'autoCreate',
      render: (value: boolean, record) => {
        return (
          <Switch
            checked={value || false}
            onChange={async (checked) => {
              await net.fetch(
                stockSyncBatchUpdate({
                  platformSkuIds: [record?.platformSkuId],
                  autoCreate: checked,
                }),
              );
              onReload?.();
            }}
          />
        );
      },
    },
    {
      width: 'remark',
      title: '最近同步结果',
      dataIndex: 'lastSyncResult',
      key: 'lastSyncResult',
      render: (value) => {
        if (value === undefined || value === null) {
          return '-';
        }
        return (
          <Typography.Text type={value === 0 ? 'danger' : 'success'}>
            {value === 0 ? '失败' : '成功'}
          </Typography.Text>
        );
      },
    },
    {
      width: 'remark',
      title: '最近同步库存数',
      dataIndex: 'lastSyncNum',
      key: 'lastSyncNum',
    },
    {
      width: 'time',
      title: '最近同步时间',
      dataIndex: 'lastSyncTime',
      key: 'lastSyncTime',
    },
    {
      width: 'remark',
      title: '是否预售',
      dataIndex: 'preSale',
      key: 'preSale',
      render: (text: boolean) => {
        return Number(text) === 1 ? '是' : '否';
      },
    },
    {
      width: 'remark',
      title: '是否组合',
      dataIndex: 'type',
      key: 'type',
      render: (text: number) => {
        return text === 2 ? '是' : '否';
      },
    },
    {
      width: 'remark',
      title: '商品编码',
      dataIndex: 'goodsItemNo',
      key: 'goodsItemNo',
      render: (text, record) => {
        const { type, distributionType } = record;
        // TODO: yifeng 2025 08 15 临时添加，会替换。
        if (type === 2 && distributionType === 1) {
          return (
            <Text>
              <Tag color="blue">组合</Tag>
              <Text>{text || PLACEHOLDER}</Text>
            </Text>
          );
        } else if (distributionType === 2 && type === 2) {
          return (
            <Text>
              <Tag color="blue">组合</Tag>
              <Tag color="blue">分销</Tag>
              <Text>{text || PLACEHOLDER}</Text>
            </Text>
          );
        } else {
          return <span>{text}</span>;
        }
      },
    },
    {
      width: 'remark',
      title: '规格编码',
      dataIndex: 'goodsSkuNo',
      key: 'goodsSkuNo',
    },
    {
      width: 'remark',
      title: '规格',
      dataIndex: 'goodsSkuName',
      key: 'goodsSkuName',
    },
    {
      width: 'action',
      title: '操作',
      key: 'opts',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    onClick={() => {
                      openTab?.(routerMap.inventorySyncLog.route, {
                        search: {
                          platformSkuId: record.platformSkuId,
                          shopId: record.shopId,
                        },
                      });
                    }}
                  >
                    日志
                  </Typography.Link>
                ),
                key: '日志',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => [
  {
    type: 'collection',
    formItemProps: {
      label: '日期类型',
      name: '',
    },
    fieldProps: {
      nameOptions: dateTypeOptions?.map((item) => {
        return {
          type: 'rangePicker',
          formItemProps: {
            label: item.key,
            name: item.value,
          },
          fieldProps: {
            fieldNames: {
              start: `${item.value}Start`,
              end: `${item.value}End`,
            },
            showTime: {
              defaultValue: [
                dayjs('00:00:00', 'HH:mm:ss'),
                dayjs('23:59:59', 'HH:mm:ss'),
              ],
            },
            minDate: dayjs('1990'),
            presets: getDateTimeRanges(),
            allowEmpty: [true, true],
          },
        };
      }),
    },
  },
  {
    key: 'shopIdList',
    formItemProps: {
      label: '店铺',
      name: 'shopIdList',
    },
    renderFormItem: () => {
      return (
        <ShopSelect
          mode="multiple"
          maxTagCount={1}
          labelInValue={false}
          request={basicQueryShopList}
          params={{ shopType: 1, enable: 1 }}
          fieldNames={{
            label: 'shopName',
            value: 'id',
            searchKey: 'shopName',
          }}
          placeholder="请选择"
        />
      );
    },
  },
  {
    type: 'batchInput',
    formItemProps: {
      label: '店铺规格编码',
      name: 'platformSkuNoList',
    },
    fieldProps: {
      placeholder: `请输入`,
      allowClear: true,
      showConfig: true,
    },
  },
  {
    type: 'batchInput',
    formItemProps: {
      label: '规格编码',
      name: 'goodsSkuNoList',
    },
    fieldProps: {
      placeholder: `请输入`,
      allowClear: true,
      showConfig: true,
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '店铺商品名称',
      name: 'platformItemName',
    },
  },
  {
    type: 'batchInput',
    formItemProps: {
      label: '店铺商品ID',
      name: 'platformItemIds',
    },
    fieldProps: {
      placeholder: `请输入`,
      allowClear: true,
      showConfig: false,
    },
  },
  {
    type: 'batchInput',
    formItemProps: {
      label: '店铺规格ID',
      name: 'platformSkuIds',
    },
    fieldProps: {
      placeholder: `请输入`,
      allowClear: true,
      showConfig: false,
    },
  },
  {
    type: 'localSearchSelect',
    key: 'platformState',
    formItemProps: {
      label: '在售状态',
      name: 'platformState',
    },
    fieldProps: {
      options: saleStatusOptions,
    },
  },
  {
    type: 'localSearchSelect',
    key: 'autoSync',
    formItemProps: {
      label: '自动同步',
      name: 'autoSync',
    },
    fieldProps: {
      options: OnOrCloseOptions,
    },
  },
  {
    type: 'localSearchSelect',
    key: 'autoCreate',
    formItemProps: {
      label: '自动上架',
      name: 'autoCreate',
    },
    fieldProps: {
      options: OnOrCloseOptions,
    },
  },
  {
    type: 'localSearchSelect',
    key: 'type',
    formItemProps: {
      label: '是否组合',
      name: 'type',
    },
    fieldProps: {
      options: isGroupOptions,
    },
  },
  {
    type: 'localSearchSelect',
    key: 'preSale',
    formItemProps: {
      label: '是否预售',
      name: 'preSale',
    },
    fieldProps: {
      options: YesNoOptions,
    },
  },
  {
    type: 'localSearchSelect',
    key: 'lastSyncResult',
    formItemProps: {
      label: '最近同步结果',
      name: 'lastSyncResult',
    },
    fieldProps: {
      options: SuccessOrFailOptions,
    },
  },
];
