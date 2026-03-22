/**
 * 是否是移动端浏览器
 * @returns boolean
 */
export const isMobileDevice = () => {
  const regex_match =
    /(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i;
  const u = navigator.userAgent;
  if (null == u) {
    return true;
  }

  const result = regex_match.exec(u);

  if (null == result) {
    return false;
  } else {
    return true;
  }
};

/**
 * 是否是微信浏览器
 * @returns boolean
 */
export const isWechat = () => {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.match(/MicroMessenger/i)) {
    return true;
  }
  return false;
};

/**
 * 是否是火狐浏览器
 * @returns boolean
 */
export const isFirefox = () => {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('firefox')) {
    return true;
  }
  return false;
};

/**
 * 是否是Safari
 * @returns boolean
 */
export const isSafari = () => {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('safari')) {
    return true;
  }
  return false;
};

/**
 * 是否是mac客户端
 * @returns boolean
 */
export const isMac = () => {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('mac')) {
    return true;
  }
  return false;
};
