/**
 * 获取cookie
 * @param name
 * @returns value
 */
export const getCookieValue = (name: string): string | null => {
  let cookieValue: string | null = null;
  if (document.cookie && document.cookie != '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i]?.replace(/(^\s*)|(\s*$)/g, '');
      if (cookie?.substring(0, name.length + 1) == name + '=') {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
};

/**
 * 删除cookie
 * @deprecated 这个删除cookie的方法有点儿问题
 * @param name
 */
export const delCookie = (name: string) => {
  const exp = new Date();
  exp.setTime(exp.getTime() + -1 * 24 * 60 * 60 * 1000);
  const cval = getCookieValue(name);
  document.cookie = name + '=' + cval + '; expires=' + exp.toUTCString();
};
