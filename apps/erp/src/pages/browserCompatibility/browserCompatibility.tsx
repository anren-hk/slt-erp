import { Button, Modal, Tooltip } from '@slt/base-ui';
import React, { useEffect, useState } from 'react';
import { createStyles } from 'antd-style';

import useBrowserCompatibility from './useBrowserCompatibility';

import googleIcon from './icon/google.png';
import FirefoxIcon from './icon/Firefox.png';
import safari from './icon/safari.png';
import QQIcon from './icon/QQ.png';
import sixIcon from './icon/360.png';
import operaIcon from './icon/opera.png';
import edgeIcon from './icon/edge.png';

const BrowserCompatibility: React.FC = () => {
  const browserSupportList = [
    {
      icon: edgeIcon,
      name: 'Edge',
      downloadLink: 'https://www.microsoft.com/zh-cn/edge/',
    },
    {
      icon: googleIcon,
      name: '谷歌',
      downloadLink: 'https://www.google.cn/chrome/',
    },
    {
      icon: safari,
      name: 'Safari',
      downloadLink: 'https://www.apple.com.cn/safari/',
    },
    {
      icon: FirefoxIcon,
      name: 'Firefox',
      downloadLink: 'https://www.mozilla.org/firefox/',
    },
    {
      icon: operaIcon,
      name: 'Opera',
      downloadLink: 'https://www.opera.com/',
    },
    {
      icon: sixIcon,
      name: '360',
      downloadLink: 'https://browser.360.cn/',
    },
    {
      icon: QQIcon,
      name: 'QQ浏览器',
      downloadLink: 'https://browser.qq.com/',
    },
  ];
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { name, version, supported, unsupportedReason } =
    useBrowserCompatibility();

  const { styles } = useStyles();

  useEffect(() => {
    setIsModalOpen(!supported);
  }, [supported]);

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  // 点击图标时跳转到对应的浏览器下载页面
  const handleClick = (url: string) => {
    window.open(url, '_blank'); // '_blank' 确保在新标签页或窗口打开
  };

  return (
    <>
      <Modal
        title="系统提示"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        type="view"
        closable={false}
        footer={() => (
          <Button key="back" onClick={handleOk}>
            确认
          </Button>
        )}
      >
        <div className="h-full w-full">
          <div className={styles.browser_compatibility_header}>
            <div className={styles.browser_compatibility_title}>
              浏览器升级建议
            </div>
            <p>
              您使用的浏览器内核版本过低，为提升使用体验，建议尽快完成浏览器升级，否则可能会导致页面内容显示错乱，影响正常使用。
            </p>
          </div>

          <p>以下为官方推荐浏览器，可点击去升级或下载最新版本</p>
          <div className={styles.browser_compatibility_content}>
            {browserSupportList.map((browser, index) => (
              <div key={index} className={styles.browser_compatibility_icon}>
                <img
                  className={styles.browser_compatibility_img}
                  src={browser.icon}
                  onClick={() => handleClick(browser.downloadLink)} // 点击图标跳转
                />
                <span className={styles.browser_compatibility_name}>
                  {browser.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ token, css }) => {
  // TODO 样式问题还需和UI确定细节
  return {
    browser_compatibility_header: css`
      margin-bottom: 10px;
    `,

    browser_compatibility_title: css`
      font-weight: bold;
      text-align: center;
    `,

    browser_compatibility_content: css`
      display: flex;
      justify-content: space-around;
      align-items: center;
      height: 60px;
      padding: 45px 15px;
    `,

    browser_compatibility_icon: css`
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      align-items: center;
    `,

    browser_compatibility_img: css`
      width: 36px;
      height: 36px;
      cursor: pointer;
      margin-bottom: 8px;
    `,

    browser_compatibility_name: css`
      font-size: 14px;
    `,
  };
});

export default BrowserCompatibility;
