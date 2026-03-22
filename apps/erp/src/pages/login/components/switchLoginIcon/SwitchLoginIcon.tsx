import React from 'react';
import { Flex, IconFont, Image, Tooltip, WechatOutlined } from '@slt/base-ui';
import type { SwitchLoginIconProps } from './SwitchLoginIcon.types';
import { useSwitchLoginIcon } from './useSwitchLoginIcon';
import { useStyles } from './SwitchLoginIcon.style';
import { loginSwitchAccountImg, loginSwitchWechatImg } from '@slt/utils';

export const SwitchLoginIcon = (props: SwitchLoginIconProps) => {
  const { isWrChatLogin, handleSwitch } = useSwitchLoginIcon(props);
  const { styles } = useStyles();

  return (
    <>
      <div className={styles.switch_triangle} />
      <Tooltip
        color="blue"
        placement="topRight"
        title={
          isWrChatLogin ? (
            <Flex align="center" gap={2}>
              <IconFont type="icon-icon_zhanghao" />
              账号密码登录
            </Flex>
          ) : (
            <Flex align="center" gap={2}>
              <WechatOutlined />
              微信登录更便捷
            </Flex>
          )
        }
      >
        <div className={styles.switch_img_wrap}>
          {isWrChatLogin ? (
            <img
              src={loginSwitchAccountImg}
              className={styles.switch_img}
              onClick={handleSwitch}
            />
          ) : (
            <img
              src={loginSwitchWechatImg}
              className={styles.switch_img}
              onClick={handleSwitch}
            />
          )}
        </div>
      </Tooltip>
    </>
  );
};
