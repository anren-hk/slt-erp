import React from 'react';
import { Flex, Typography } from '@slt/base-ui';
import {
  sltBackendLoginBg,
  sltLoginBg,
  sltLogoUrl,
  sltRegisterBg,
  sltSloganUrl,
} from '@slt/utils';
import { useStyles } from './RegisterLoginLayout.style';

const classNames = {
  login: {
    contentWrap: 'login_content_wrap',
    content: 'login_content',
    bgImg: sltLoginBg,
  },
  register: {
    contentWrap: 'register_content_wrap',
    content: 'register_content',
    bgImg: sltRegisterBg,
  },
  backendLogin: {
    contentWrap: 'login_content_wrap',
    content: 'login_content',
    bgImg: sltBackendLoginBg,
  },
};

type Props = {
  type: 'login' | 'register' | 'backendLogin';
  children: React.ReactNode;
};

export const RegisterLoginLayout = (props: Props) => {
  const { type, children } = props;
  const { contentWrap = '', content = '', bgImg = '' } = classNames[type] || {};

  const { styles } = useStyles();

  return (
    <div className={styles.layout_wrap}>
      <img src={sltSloganUrl} className={styles.slt_logo} />
      <img className={styles.slt_banner} src={bgImg} />
      <Flex align="center" className={`common_content_wrap ${contentWrap}`}>
        <Flex vertical align="center" className={`common_content ${content}`}>
          {children}
        </Flex>
      </Flex>
      <div className="fixed bottom-[12px] w-full text-center text-text-tertiary">
        Copyright © 湖州云梯科技有限公司
      </div>
    </div>
  );
};
