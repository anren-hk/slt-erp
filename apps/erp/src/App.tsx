import { BizAppProvider, msgError } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  clearScanSearchParamsAndReload,
  getWxScanUrlRoute,
  onLoginErrorCodeTips,
  onRedirectToLogin,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { locale } from 'dayjs';
import 'dayjs/locale/zh-cn';
import { useEffect, useMemo } from 'react';
import { RouterProvider } from 'react-router-dom';
import { errorcodeWhiteList } from './constants/common';
import { router } from './router/router';
import { useUserInfo } from './store/system';
import { isNil, omitBy } from 'lodash-es';
import { appValueTypeMap } from './components/biz/appConfigForm/appValueTypeMap';
import { erpWithoutLoginRouteList } from './router/withoutLogin';
import { useUploadDropState } from '@/hooks/useUploadDropState';

locale('zh-cn');

net.addListener({
  onResponse: ({ response }) => {
    errorCallback(response);
  },
});

const scanParamKeys = ['code', 'state', 'isScan', 'type', 'employeeId'];

const useStyles = createStyles(() => {
  return {
    container: {
      height: '100%',
    },
  };
});

type ErrorResponse =
  | {
      code?: number;
      message?: string | undefined;
      hideErrorTips?: boolean;
    }
  | undefined;

// 推广商城、商品的链接未登录跳转注册页(解决未登录时会首先跳转supplierDistributionMall)
const promotionLinkNotLoggedToRegister = () => {
  const { search, pathname } = window.location;
  if (search.includes('promotionContent') || search.includes('inviteCode')) {
    const locationSearch = new URLSearchParams(search);
    locationSearch.set('redirectUrl', `${pathname}${search}`);
    window.location.href = `/register?${locationSearch.toString()}`;
    return;
  }
};

const errorCallback = (error: ErrorResponse) => {
  const { code, message, hideErrorTips } = error || {};
  const { unLogin, errorTips } = onLoginErrorCodeTips({ code });
  if (unLogin) {
    if (errorTips) {
      msgError(errorTips);
    }

    promotionLinkNotLoggedToRegister();
    onRedirectToLogin(erpWithoutLoginRouteList);
    return;
  }
  if (
    code !== 200 &&
    !errorcodeWhiteList.includes(code ?? 0) &&
    !hideErrorTips
  ) {
    // code 不为 200 且不在白名单中，并且没有隐藏错误提示
    msgError(message || '请求失败');
    return;
  }
};

function App() {
  const { search } = window.location;
  const searchParams = Object.fromEntries(new URLSearchParams(search ?? ''));
  const {
    isScan,
    code = '',
    state = '',
    type = '',
    employeeId,
  } = searchParams || {};

  const { styles } = useStyles();
  const userInfo = useUserInfo();

  const { handleTaskSuccessByType } = useUploadDropState();

  const bizContextValue = useMemo(
    () => ({
      net,
      userId: userInfo?.userId,
      valueTypeMap: appValueTypeMap,
      handleTaskSuccessByType,
    }),
    [handleTaskSuccessByType, userInfo?.userId],
  );

  useEffect(() => {
    if (isScan && code && state && type) {
      // 微信扫码后回调，保存地址栏参数后清除再次刷新
      const params = omitBy(
        {
          employeeId,
          urlRoute: getWxScanUrlRoute(),
          callback: { code, state },
        },
        isNil,
      );

      sessionStorage.setItem(type, JSON.stringify(params));
      clearScanSearchParamsAndReload(scanParamKeys);
    }
  }, [code, isScan, state, type, employeeId]);

  return (
    <BizAppProvider value={bizContextValue}>
      <div className={styles.container}>
        <RouterProvider router={router} />
      </div>
    </BizAppProvider>
  );
}

export default App;
