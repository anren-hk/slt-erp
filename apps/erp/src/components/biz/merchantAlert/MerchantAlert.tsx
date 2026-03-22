import { forwardRef, useImperativeHandle } from 'react';
import { Alert, Flex, Typography } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { MerchantType } from '@slt/utils';
import {
  distributorMerchantWaitAuditCount,
  supplierMerchantWaitAuditCount,
} from '@slt/services';
import type {
  MerchantAlertProps,
  MerchantAlertRef,
} from './MerchantAlert.types';

const { Text, Link } = Typography;

export const MerchantAlert = forwardRef<MerchantAlertRef, MerchantAlertProps>(
  (props, ref) => {
    const { merchantType, onQuery } = props;
    const { data: count, reload } = useQuery(
      merchantType === MerchantType.SUPPLIER
        ? supplierMerchantWaitAuditCount()
        : distributorMerchantWaitAuditCount(),
    );

    useImperativeHandle(ref, () => ({
      reloadCount: reload,
    }));

    return count ? (
      <Alert
        type="info"
        showIcon
        className="m-xs"
        message={
          <Flex gap={24}>
            <Text>
              待审核
              <Text strong type="warning">
                {` ${count}位 `}
              </Text>
              商家希望和您合作，请及时审核
            </Text>
            <Link onClick={onQuery}>查看</Link>
          </Flex>
        }
      />
    ) : null;
  },
);
