import { Outlet } from 'react-router-dom';
import { useMenuList } from '@/hooks/useMenuList';
import { Flex, Spin, useLoadGlobalSetting } from '@slt/base-ui';
import { useLoginAccountInfo } from '@/hooks/useLoginAccountInfo';

export default function LoggedLayout() {
  const { isLoading: isLoadingMenuList } = useMenuList();
  const { isLoading: isLoadingLoginInfo } = useLoginAccountInfo();

  useLoadGlobalSetting();

  if (isLoadingMenuList || isLoadingLoginInfo) {
    return (
      <Flex className="flex-center h-full w-full">
        <Spin spinning size="large" />
      </Flex>
    );
  }

  return <Outlet />;
}
