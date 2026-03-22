import { useUserInfo } from '@/store/system';
import {
  setUser,
  browserTracingIntegration,
  init,
  replayIntegration,
} from '@sentry/react';
import { Env, webEnv } from '@slt/utils';
import { isEmpty } from 'lodash-es';
import { useEffect } from 'react';

/** 需要过滤掉，不上报sentry的报错消息字符串数组 */
const filteredErrorMessage = [
  // 测试环境，构建删除了前一版本的资源文件导致的报错，前端已用errorBoundary捕获并提示了
  'Failed to fetch dynamically imported module',
  // form表单校验的promise报错
  'Object captured as promise rejection with keys: errorFields, outOfDate, values',
];

const disabledSentry = () => {
  return webEnv.isLocal() || webEnv.isTest();
};

/**
 * 初始化Sentry异常统计。地址：https://sentry.zhizhuma.com
 */
export const initSentry = () => {
  if (disabledSentry()) {
    return;
  }

  const env = webEnv.getEnv();
  const environment = isEmpty(env) ? Env.Production : env;

  // ERP目前没什么用户，可以先设置高一点
  const productionReplaySampleRate = 1;

  const replaysRate =
    webEnv.isProduction() || webEnv.isUat() ? productionReplaySampleRate : 0;

  const replay = replayIntegration({
    // 暂不考虑隐私问题
    maskAllText: false,
    maskAllInputs: false,
  });

  init({
    dsn: import.meta.env.VITE_SENTRY_DSN as string,
    tracePropagationTargets: [/^https:\/\/work.*\.shuliantong\.cn/],
    integrations: [browserTracingIntegration(), replay],
    release: `${import.meta.env.VITE_SENTRY_PROJECT}@${
      import.meta.env.VITE_APP_VERSION
    }`,
    environment,
    normalizeDepth: 10,

    // Performance Monitoring
    tracesSampleRate: 1.0,

    // 错误抓取的百分比
    sampleRate: 1.0,

    replaysSessionSampleRate: replaysRate,
    replaysOnErrorSampleRate: replaysRate,
    beforeSend: (event, hint) => {
      console.log('🐞 ==situ==> beforeSend', { event, hint });

      // 过滤因发布导致获取资源不存在的错误，已通过UI交互处理
      const exceptionArr = event.exception?.values;
      if (Array.isArray(exceptionArr) && exceptionArr.length > 0) {
        const isDynamicalImportError = exceptionArr.some((ev) =>
          filteredErrorMessage.some((msg) => !!ev?.value?.includes?.(msg)),
        );
        if (isDynamicalImportError) {
          return null;
        }
      }
      return event;
    },
  });
};

/**
 * 设置Sentry用户信息
 * - 方便排查具体的问题
 * - 方便统计crash free users数据
 */
export const useUpdateSentryUser = () => {
  const userInfo = useUserInfo();
  useEffect(() => {
    if (disabledSentry()) {
      return;
    }
    if (userInfo) {
      const user = {
        id: userInfo.userId,
        username: userInfo.showName,
        company: userInfo?.tenantName,
        tenantName: userInfo?.tenantName,
        tenantId: userInfo?.tenantId,
        userRole: userInfo?.roleNames,
      };
      setUser(user);
    } else {
      setUser(null);
    }
  }, [userInfo]);
};
