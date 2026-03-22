import { useCallback, useMemo, useState } from 'react';
import { Form, msgError, msgWarn } from '@slt/base-ui';
import type { VerifyCodeInputProps } from './VerifyCodeInput.type';
import { CODE_SEND_ERROR_MSG } from './constants';
import { ONE_MINUTE, ONE_SECOND, TEN_MINUTE } from '../weChatBind/constants';
import { SmsCodeSceneType } from '@slt/utils';
import { anonSmsSendValidCode, anonSmsSendValidCodeV2 } from '@slt/services';

export const useVerifyCodeInput = (params: VerifyCodeInputProps) => {
  const {
    mobileValue,
    mobileKey = 'mobile',
    sceneCode = SmsCodeSceneType['注册'],
  } = params;
  const form = Form.useFormInstance();

  const [countDown, setCountDown] = useState(ONE_MINUTE);
  const [overdueCountDown, setOverdueCountDown] = useState(TEN_MINUTE);
  const [clickSendBtn, setClickSendBtn] = useState(false);

  const handleCountDown = useCallback((second: number) => {
    let timer: NodeJS.Timeout | null = null;
    if (second > 0) {
      setCountDown(second - ONE_SECOND);
    }
    if (second === 0) {
      setCountDown(0);
      if (timer) {
        clearTimeout(timer);
      }
      return;
    }

    timer = setTimeout(() => {
      handleCountDown(second - ONE_SECOND);
    }, ONE_SECOND);
  }, []);

  /** 验证码逾期倒计时 */
  const handleOverdueCountDown = useCallback((second: number) => {
    let timer: NodeJS.Timeout | null = null;
    if (second > 0) {
      setOverdueCountDown(second - ONE_SECOND);
    }
    if (second === 0) {
      setOverdueCountDown(0);
      if (timer) {
        clearTimeout(timer);
      }
      return;
    }

    timer = setTimeout(() => {
      handleOverdueCountDown(second - ONE_SECOND);
    }, ONE_SECOND);
  }, []);

  const handleErrMobileTips = useCallback(() => {
    msgWarn('请检查手机号格式');
  }, []);

  const handleSendVerifyCode = useCallback(async () => {
    const mobile = mobileValue || form?.getFieldValue(mobileKey);
    if (!mobile) {
      handleErrMobileTips();
      return;
    }

    const params = {
      mobile,
      sceneCode,
    };
    try {
      const api =
        sceneCode === SmsCodeSceneType['数据导出']
          ? anonSmsSendValidCodeV2
          : anonSmsSendValidCode;
      const res = await api(params);
      const { success, message } = res;
      if (success) {
        setClickSendBtn(true);
        // 验证码发送成功, 开启发送限制倒计时及逾期倒计时
        handleCountDown(ONE_MINUTE);
        handleOverdueCountDown(TEN_MINUTE);
      } else if (message && message !== 'success') {
        msgError(message);
      }
    } catch (error) {
      msgError(CODE_SEND_ERROR_MSG);
    }
  }, [
    form,
    mobileValue,
    mobileKey,
    sceneCode,
    handleErrMobileTips,
    handleCountDown,
    handleOverdueCountDown,
  ]);

  const handleGetVerifyCode = useCallback(() => {
    if (mobileValue) {
      handleSendVerifyCode();
    } else if (form) {
      form
        .validateFields([mobileKey])
        .then(() => {
          handleSendVerifyCode();
        })
        .catch(() => {
          handleErrMobileTips();
        });
    } else {
      handleErrMobileTips();
    }
  }, [mobileValue, form, mobileKey, handleErrMobileTips, handleSendVerifyCode]);

  const disabled = useMemo(
    () => countDown > 0 && countDown !== ONE_MINUTE,
    [countDown],
  );

  const second = useMemo(() => Math.floor(countDown / ONE_SECOND), [countDown]);

  return {
    ...params,
    disabled,
    second,
    clickSendBtn,
    overdueCountDown,
    handleGetVerifyCode,
  };
};
