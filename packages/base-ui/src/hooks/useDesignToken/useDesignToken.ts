import { theme } from 'antd';

/**
 * 使用antd的theme.useToken()方法获取antd的design token
 */
export const useDesignToken = () => {
  const { token } = theme.useToken();

  return token;
};
