import { Flex, GoodsImage, Typography } from '@slt/base-ui';
import type { TableColumnType } from '@slt/base-ui';
import type { ContrastRecordRespVO, QueryShopListDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { useMemo } from 'react';
import { ApportionTypeEnum } from '@/components/biz/baseBillDetail/BaseBillDetail.types';
import { isNil } from 'lodash-es';

export const useColumns = ({
  shareType,
}: {
  shareType?: ApportionTypeEnum;
}) => {
  const billColumns = useMemo((): TableColumnType<ContrastRecordRespVO>[] => {
    return [
      {
        width: 'billNo',
        title: '单据编号',
        key: 'billNo',
        ellipsis: true,
        batchCopy: true,
        rowCopy: true,
      },
      {
        title: '单据类型',
        key: 'billTypeName',
      },
      {
        width: 'time',
        title: '单据日期',
        key: 'billDateTime',
      },
      {
        title: '店铺',
        key: 'shopName',
      },
      {
        width: 'billNo',
        title: '原始订单号',
        key: 'resourcePlatformBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: 200,
        title: '单据金额',
        key: 'receivableAmount',
        render: (record: string) => {
          if (!record) {
            return PLACEHOLDER;
          }
          return record.replace(/-/g, '');
        },
      },
      {
        width: 'number',
        title: '分摊金额',
        key: 'apportionAmount',
      },
      {
        width: 'billNo',
        title: '内部订单号',
        key: 'resourceBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        width: 'billNo',
        title: '线上交易单号',
        key: 'resourceOnlineBillNo',
        batchCopy: true,
        rowCopy: true,
      },
      {
        title: '业务员',
        key: 'salesManName',
      },
      {
        title: '部门',
        key: 'departmentName',
      },
      {
        width: 'remark',
        title: '单据备注',
        key: 'remark',
        ellipsis: true,
      },
      {
        title: '业务类型',
        key: 'businessName',
      },
    ];
  }, []);

  const shopColumns = useMemo((): TableColumnType<QueryShopListDTO>[] => {
    return [
      {
        title: '店铺名称',
        key: 'shopName',
      },
      {
        title: '平台类型',
        dataIndex: 'platformLogoUrl',
        key: 'platformLogoUrl',
        render: (value, record) => {
          const { platformTypeDesc, platformLogoUrl } = record;
          return (
            <Flex align="center">
              <GoodsImage size="small" src={platformLogoUrl} />
              <span className="ml-xxs">{platformTypeDesc}</span>
            </Flex>
          );
        },
      },
      {
        width: 200,
        title: '分摊金额',
        key: 'apportionAmount',
      },
      {
        title: '店铺简称',
        key: 'shortName',
      },
      {
        title: '平台店铺名称',
        key: 'extShopName',
      },
      {
        width: 'billNo',
        title: '平台店铺账号/ID',
        key: 'extShopId',
      },
      {
        title: '启用状态',
        key: 'enable',
        render: (value, record) => {
          const { enable } = record;
          if (isNil(enable)) {
            return PLACEHOLDER;
          }
          return enable === 1 ? (
            <Typography.Text>启用</Typography.Text>
          ) : (
            <Typography.Text>停用</Typography.Text>
          );
        },
      },
    ];
  }, []);

  const columns =
    shareType === ApportionTypeEnum.按单据分摊 ? billColumns : shopColumns;

  return { columns };
};
