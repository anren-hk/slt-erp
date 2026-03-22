import { useCallback, useState } from 'react';
import { Tooltip } from 'antd';
import { isNil } from 'lodash-es';
import { CheckOutlined, CopyOutlined } from '@ant-design/icons';
import { copyToClipboard } from '@slt/base-utils';
import type { CopyBtnProps } from '../types';

const delay = 3000;

export const CopyBtn = (props: CopyBtnProps) => {
  const { content, copyable } = props;

  const [copyTitle, setCopyTitle] = useState('复制');
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(
    async (e?: React.MouseEvent<HTMLButtonElement>) => {
      let text = (content as string)?.toString();
      try {
        if (
          !isNil(copyable) &&
          typeof copyable === 'object' &&
          !isNil(copyable.text)
        ) {
          text =
            typeof copyable.text === 'function'
              ? await copyable?.text()
              : copyable?.text;
        }
      } catch (error) {
        //
      }

      void copyToClipboard(text).then(() => {
        setCopied(true);
        setCopyTitle('复制成功');

        if (!isNil(copyable) && typeof copyable === 'object') {
          copyable?.onCopy?.(e);
        }

        setTimeout(() => {
          setCopyTitle('复制');
          setCopied(false);
        }, delay);
      });

      e?.stopPropagation();
      e?.preventDefault();
    },
    [content, copyable],
  );

  return (
    <Tooltip title={copyTitle}>
      <button
        onClick={onCopy}
        className="cursor-pointer !border-none !bg-transparent pl-xxs align-bottom text-primary"
      >
        {copied ? <CheckOutlined className="text-success" /> : <CopyOutlined />}
      </button>
    </Tooltip>
  );
};
