import { useState, useEffect } from 'react';

type BrowserRegexType = {
  name: string;
  regex: RegExp;
};

type BrowserInfoType = {
  name: string; //浏览器名字
  version: number; //版本
  supported: boolean; //浏览器是否支持
  unsupportedReason: string; //不支持的原因
};

// 配置支持的浏览器及其最低版本
const browserConfig: { [key: string]: number } = {
  Chrome: 100,
  Edge: 100,
  Firefox: 100,
  Safari: 15.4,
  Opera: 100,
  '360': 100,
  QQBrowser: 100,
};

// 检查浏览器版本及支持情况
const checkBrowserCompatibility = () => {
  let browserInfo: BrowserInfoType = {
    name: '',
    version: 0,
    supported: true,
    unsupportedReason: '',
  };
  const userAgent = navigator.userAgent;

  //判断是不是移动设备
  const isMobile = /Mobi|Android|iPhone|iPad|iPod|Windows Phone/i.test(
    userAgent,
  );

  if (isMobile) {
    browserInfo.name = userAgent;
    browserInfo.supported = true;
    browserInfo.unsupportedReason = '非桌面设备';
    return browserInfo;
  }

  // 提取浏览器名称和版本号
  const browserRegex: BrowserRegexType[] = [
    { name: 'Chrome', regex: /Chrome\/(\d+)/ },
    { name: 'Edg', regex: /Edg\/(\d+)/ },
    { name: 'Firefox', regex: /Firefox\/(\d+)/ },
    { name: 'Opera', regex: /OPR\/(\d+)/ },
    { name: '360', regex: /360.*Browser\/(\d+)/ },
    { name: 'QQBrowser', regex: /QQBrowser\/(\d+)/ },
    { name: 'Safari', regex: /Version\/(\d+)/ },
  ];

  //不支持的浏览器
  const unSupportedBrowserRegex: BrowserRegexType[] = [
    /**IE */
    { name: 'Internet Explorer', regex: /MSIE\/(\d+)/ },
  ];

  /**
   * @description: 得到Chromium的版本号
   * @param {string} userAgent
   * @return {*}
   */
  const getChromiumVersion = (userAgent: string) => {
    const matchChromium = userAgent.match(/Chrome\/(\d+)/);
    return matchChromium ? parseInt(matchChromium[1], 10) : 0;
  };

  // 1 如果是搜狗或者ie直接返回
  for (let { name, regex } of unSupportedBrowserRegex) {
    const match = userAgent.match(regex);
    if (match) {
      const version = parseInt(match[1], 10);
      browserInfo.name = name;
      browserInfo.version = version;
      browserInfo.supported = false;
      browserInfo.unsupportedReason = 'Unsupported browser';
      return browserInfo;
    }
  }

  // 循环检测浏览器
  for (let { name, regex } of browserRegex) {
    const match = userAgent.match(regex); // 结果是可能为 null

    if (match) {
      const version = parseInt(match[1], 10); // 如果 match 不为 null，可以安全地访问 match[1]

      browserInfo.name = name;
      browserInfo.version = version;

      // 如果是 360 或 QQBrowser，需要检查是否是 Chromium 内核且版本大于 100
      if (name === '360' || name === 'QQBrowser') {
        // 有无Chromium内核
        const isChromium =
          userAgent.includes('Chrome') || userAgent.includes('Chromium');
        // Chromium内核的斑斑
        const version = getChromiumVersion(userAgent);

        if (!isChromium || version <= 100) {
          browserInfo.supported = false;
          browserInfo.unsupportedReason = `${name} must be Chromium-based and version > 100`;
        }
      } else {
        // 对其他浏览器，正常根据配置检查版本是否支持
        const minVersion = browserConfig[name];

        if (version < minVersion) {
          browserInfo.supported = false;
          browserInfo.unsupportedReason = `${name} version < ${minVersion}`;
        }
      }
      break;
    }
  }

  // 如果没有找到匹配的浏览器,检测是否有Chromium且版本>=100
  if (browserInfo.name === '' && getChromiumVersion(userAgent) < 100) {
    browserInfo.supported = false;
    browserInfo.unsupportedReason = 'Unsupported browser';
  }
  return browserInfo;
};

// Hook：检测浏览器兼容性
const useBrowserCompatibility = () => {
  const [browserInfo, setBrowserInfo] = useState({
    name: '',
    version: 0,
    supported: true,
    unsupportedReason: '',
  });

  useEffect(() => {
    const info = checkBrowserCompatibility();
    setBrowserInfo(info);
  }, []);

  return browserInfo;
};

export default useBrowserCompatibility;
