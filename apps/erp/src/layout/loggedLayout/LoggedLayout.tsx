import { useLoginAccountInfo } from '@/hooks/useLoginAccountInfo';
import { FullSpin, useLoadGlobalSetting } from '@slt/base-ui';
import { Outlet } from 'react-router-dom';
import { PasswordFreeLoginApplicationModal } from '../mainLayout/components/passwordFreeLoginApplicationModal/passwordFreeLoginApplicationModal';
import { useUpdateSentryUser } from '@/init/sentry';

export default function LoggedLayout() {
  const {
    isLoading: isLoadingLoginInfo,
    currentId,
    handleCloseAuthModal,
    modalQueue,
  } = useLoginAccountInfo();

  useLoadGlobalSetting();
  useUpdateSentryUser();

  if (isLoadingLoginInfo) {
    return <FullSpin spinning />;
  }

  return (
    <>
      <PasswordFreeLoginApplicationModal
        currentId={currentId}
        handleCloseModal={handleCloseAuthModal}
        modalQueue={modalQueue}
      />
      <Outlet />
    </>
  );
}
