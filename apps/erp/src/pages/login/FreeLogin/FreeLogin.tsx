import { Flex, Spin } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { customerManageFreeLogin } from '@slt/services';
import { useEffect } from 'react';

const FreeLogin = () => {
  const { search } = window.location;
  const searchParams = Object.fromEntries(new URLSearchParams(search ?? ''));
  const { erpTenantId, applyId, redirectUrl } = searchParams || {};

  const { data, isLoading } = useQuery(
    customerManageFreeLogin({ erpTenantId, applyId }),
    {
      queryOptions: {
        enabled: !!erpTenantId && !!applyId,
      },
    },
  );

  useEffect(() => {
    if (data) {
      window.location.href = redirectUrl || '/index';
    }
  }, [data, redirectUrl]);

  return (
    <>
      <Flex className="flex-center h-full w-full">
        <Spin spinning={isLoading} size="large" />
      </Flex>
    </>
  );
};

export default FreeLogin;
