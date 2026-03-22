import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useIsExistInviteParams = () => {
  const [searchParams] = useSearchParams();

  const inviteUserId = searchParams.get('inviteUserId');
  const inviteTenantId = searchParams.get('inviteTenantId');
  const channelDetailId = searchParams.get('channelDetailId');
  const inviteParams = useMemo(() => {
    const params = {} as {
      inviteUserId?: string | number;
      inviteTenantId?: string | number;
      channelDetailId?: string | number;
    };
    if (inviteUserId) {
      params.inviteUserId = inviteUserId;
    }

    if (inviteTenantId) {
      params.inviteTenantId = inviteTenantId;
    }

    if (channelDetailId) {
      params.channelDetailId = channelDetailId;
    }
    return params;
  }, [inviteUserId, inviteTenantId, channelDetailId]);

  return [inviteParams];
};
