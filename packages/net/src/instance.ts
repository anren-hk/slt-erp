import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import type { YTResponse } from './type';

axios.defaults.headers.post['Content-Type'] = 'application/json';

const createErrorResponse = (error: any): YTResponse<undefined> => {
  const { message = '', response = {} } = error || {};
  let msg = '连接服务器失败';
  // 当响应异常时做一些处理
  if (response) {
    const { status, data } = response;
    // 处理客户端错误、服务器错误
    if (status >= 400 && status < 500) {
      msg = '加载失败，请重试';
    } else if (status >= 500) {
      msg = '服务异常，请稍后重试';
    }

    if (message == 'Network Error') {
      msg = '网络异常，请重试';
    } else if (message.includes('timeout')) {
      msg = '网络超时，请重试';
    }

    if (data?.message && data?.message !== 'success') {
      // 接口返回的业务错误信息
      msg = data?.message;
    }
  }

  return {
    success: false,
    message: msg,
    code: response?.data?.code || 0, // 0 = 网络请求响应异常，不代表业务异常，可重试
  };
};

/** 默认120s超时 */
const instance = axios.create({ timeout: 1000 * 120 });

instance.interceptors.request.use(
  async (config: AxiosRequestConfig) => {
    return config;
  },
  (error) => {
    // 对请求错误做些什么
    console.log(error, 'error');
  },
);

// 添加响应拦截器
instance.interceptors.response.use(
  async (response: AxiosResponse) => {
    if (response.status == 200) {
      const ytResponse: YTResponse<unknown> = { ...response.data };

      if (ytResponse.message === 'success') {
        ytResponse.success = true;
      } else {
        ytResponse.success = false;
      }

      return Promise.resolve(ytResponse);
    } else {
      let httpResponse = response.data;
      if (httpResponse === undefined) {
        httpResponse = createErrorResponse({ message: '请求失败，请重试' });
      }
      return Promise.resolve(httpResponse);
    }
  },
  (error: any) => {
    // 超出 2xx 范围的状态码都会触发该函数。
    // 对响应错误做点什么
    const errorResponse = createErrorResponse(error);
    return Promise.resolve(errorResponse);
  },
);

export default instance;
