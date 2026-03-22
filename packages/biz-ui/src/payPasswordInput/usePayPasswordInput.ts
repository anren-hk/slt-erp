import { useCallback, useState } from 'react';
import type { PayPasswordInputProps } from './PayPasswordInput.types';

export const usePayPasswordInput = (props: PayPasswordInputProps) => {
  const {
    value,
    extra,
    showEye = true,
    otpInputProps,
    onChange,
    ...rest
  } = props;

  const [isMask, setIsMask] = useState<boolean>(true);

  const onMaskChange = useCallback(() => {
    setIsMask((prev) => !prev);
  }, []);

  return {
    ...rest,
    value,
    isMask,
    extra,
    showEye,
    otpInputProps,
    onChange,
    onMaskChange,
  };
};
