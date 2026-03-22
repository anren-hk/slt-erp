import { Avatar } from '@slt/base-ui';
import type { LoginAccountInfoDTO } from '@slt/services';
import { useMemo } from 'react';

type Props = Pick<LoginAccountInfoDTO, 'smallPhoto' | 'showName'> & {
  inModal?: boolean;
};

export const UserHeader = (props: Props) => {
  const { smallPhoto, inModal } = props;
  /** 头像大小及字体大小 */
  const { size } = useMemo(() => {
    return {
      size: inModal ? 64 : 34,
    };
  }, [inModal]);

  return (
    <div
      style={{
        height: size,
        width: size,
      }}
      className="flex items-center justify-center overflow-hidden rounded-full"
    >
      <Avatar size={size} src={smallPhoto} />
    </div>
  );
};
