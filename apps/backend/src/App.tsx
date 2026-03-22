import { BizAppProvider, msgError } from '@slt/base-ui';
import { net } from '@slt/net';
import { onLoginErrorCodeTips, onRedirectToLogin } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useMemo } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router/router';
import { useUserInfo } from './store/system';
import { backendWithoutLoginRouteList } from './router/withoutLogin';
import { useUploadDropState } from './hooks/useUploadDropState';

net.addListener({
  onResponse: ({ response }) => {
    errorCallback(response);
  },
});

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

const errorCallback = (error: ErrorResponse) => {
  const { code, message, hideErrorTips } = error || {};
  const { unLogin, errorTips } = onLoginErrorCodeTips({ code });
  if (unLogin) {
    if (errorTips) {
      msgError(errorTips);
    }

    onRedirectToLogin(backendWithoutLoginRouteList);
    return;
  }
  if (code !== 200 && !hideErrorTips) {
    // code 不为 200 且没有隐藏错误提示
    msgError(message || '请求失败');
    return;
  }
};

function App() {
  const { styles } = useStyles();
  const userInfo = useUserInfo();
  const { handleTaskSuccessByType } = useUploadDropState();

  const bizContextValue = useMemo(
    () => ({
      net,
      userId: userInfo?.userId,
      handleTaskSuccessByType,
    }),
    [handleTaskSuccessByType, userInfo?.userId],
  );

  return (
    <BizAppProvider value={bizContextValue}>
      <div className={styles.container}>
        <RouterProvider router={router} />
      </div>
    </BizAppProvider>
  );
}

export default App;
