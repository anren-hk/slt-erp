import { passwordPattern } from '@slt/base-utils';

/** 登录密码校验规则 */
export const loginPwdRules = [
  { required: true, message: '请输入密码' },
  {
    pattern: passwordPattern,
    message: '8~18位，至少包含大写、小写、数字、字符任意3种',
  },
];
