import type { TableProps } from '@slt/base-ui';
import { Alert, ColumnWidth, Flex, Table } from '@slt/base-ui';
import type { BasicPlatformRolloutSupportTypesVO } from '@slt/services';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';
import { PlatformRadioGroup } from '../../platformRadioGroup/PlatformRadioGroup';
import type { ShopAuthorizationProps } from '../types';
import { useStyles } from './shopAuthorization.style';
import { useShopAuthorization } from './useShopAuthorization';

export const ShopAuthorization = (props: ShopAuthorizationProps) => {
  const {
    value = undefined,
    authDesc,
    selectedPlatformType,
    enableShopTypeList,
    isOrderServicesAuth,
    onPlatformTypeChange,
  } = useShopAuthorization(props);
  const { styles } = useStyles();

  const columns: TableProps['columns'] = [
    {
      width: ColumnWidth.RowIndex,
      title: '平台类型',
      dataIndex: 'mappingPlatformTypeName',
      key: 'mappingPlatformTypeName',
    },
    {
      width: 100,
      title: '服务订购费用',
      dataIndex: 'orderingFee',
      key: 'orderingFee',
      render: (val) => (isOrderServicesAuth ? val : '无需订购'),
    },
    {
      width: ColumnWidth.Remark,
      title: '平台技术服务费率',
      dataIndex: 'rate',
      key: 'rate',
      render: (val) => (isOrderServicesAuth ? `${val}%` : '-'),
    },
    {
      width: 130,
      title: '服务订购可返款金额',
      dataIndex: 'refundFee',
      key: 'refundFee',
      render: (val) => (isOrderServicesAuth ? val : '-'),
    },
    {
      width: 300,
      title: '说明',
      key: 'action',
      render: (_, record) => {
        const { authType, authDescUrl } = record;
        return (
          <Flex vertical>
            {authDesc}
            {authDescUrl ? (
              <a href={authDescUrl} target="_blank" rel="noreferrer">
                查看授权操作引导
              </a>
            ) : null}
          </Flex>
        );
      },
    },
  ];

  const platformOptions = useMemo(() => {
    if (!enableShopTypeList?.length) {
      return [];
    }
    return enableShopTypeList.map(
      (r): BasicPlatformRolloutSupportTypesVO => ({
        key: String(r.mappingPlatformTypeValue),
        value: r.mappingPlatformTypeName,
        extra: r.platformLogoUrl || '',
      }),
    );
  }, [enableShopTypeList]);

  return (
    <div>
      <Flex className="mb-base text-lg">选择平台类型</Flex>
      <div className="mb-base max-h-[300px] overflow-auto">
        <PlatformRadioGroup
          platformOptions={platformOptions}
          value={!isNil(value) ? String(value) : undefined}
          onSelect={onPlatformTypeChange}
        />
      </div>
      {selectedPlatformType ? (
        <>
          {isOrderServicesAuth ? (
            <Alert
              message="商家订购服务后，部分平台会收取技术服务费，服务订购可返款金额=服务订购费用*（1-平台技术服务费率）"
              closable
              className="!mb-xs"
            />
          ) : null}
          <Table
            id="1736478166"
            columns={columns}
            dataSource={[selectedPlatformType]}
            pagination={false}
            scroll={{ y: 100 }}
          />
        </>
      ) : null}
    </div>
  );
};
