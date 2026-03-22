import { defaultDuration, useNotFoundCountDown } from '@slt/base-utils';
import { Typography } from 'antd';
import type { CSSProperties } from 'react';
import React from 'react';
import NotFoundIcon from './404.png';
import { Image } from '../image/Image';

const defaultDescription = '很抱歉，您想访问的页面不存在';

type Props = {
  className?: string;
  style?: CSSProperties;
  /**
   * 倒计时时长，默认 5 秒
   */
  duration?: number;
  /**
   * 404 页面文案，默认为「很抱歉，您想访问的页面不存在」
   */
  description?: string;
  /**
   * 返回按钮文字，默认为「返回首页」
   */
  backButtonTitle?: string;
  /**
   * 倒计时结束回调
   */
  onTimeElapsed: () => void;
};

/**
 * @author chenfeng
 * @date 2023/06/19
 * @description 404页面
 */
export const NotFoundComponent: React.FC<Props> = ({
  className,
  style,
  duration,
  description,
  backButtonTitle,
  onTimeElapsed,
}: Props) => {
  const [remainSeconds] = useNotFoundCountDown({
    duration: duration ?? defaultDuration,
    onTimeElapsed,
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100vh',
        transform: `translateY(calc(-89/970 * 100vh))`,
        ...style,
      }}
      className={className ?? ''}
    >
      <Image
        preview={false}
        src={NotFoundIcon}
        style={{ width: '148px', height: '148px', marginBottom: '12px' }}
      />
      <Typography.Text
        style={{
          color: '#636F87',
          marginBottom: '10px',
        }}
      >
        {description ?? defaultDescription}
      </Typography.Text>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '50px',
            marginRight: '8px',
          }}
        >
          <Typography.Text
            style={{
              color: '#636F87',
              textAlign: 'center',
              minWidth: '10px',
            }}
          >{`${remainSeconds}`}</Typography.Text>
          <Typography.Text
            style={{
              color: '#636F87',
              textAlign: 'center',
            }}
          >
            s后
          </Typography.Text>
        </div>
        <Typography.Link
          style={{
            color: '#1677FF',
            fontSize: '14px',
            cursor: 'pointer',
            lineHeight: '22px',
          }}
          onClick={onTimeElapsed}
        >
          {backButtonTitle ?? '返回首页'}
        </Typography.Link>
      </div>
    </div>
  );
};
