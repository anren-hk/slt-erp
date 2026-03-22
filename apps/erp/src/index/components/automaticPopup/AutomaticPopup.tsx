import { Checkbox, Flex, Modal } from '@slt/base-ui';
import React, { useState } from 'react';

import { createStyles } from 'antd-style';

const useStyles = createStyles(({ prefixCls, token, css }) => ({
  container: css`
    .ant-checkbox + span {
      font-size: 12px;
    }
  `,
}));

type AnnouncementDTO = {
  title?: string;
  publishTime?: string;
  content?: string;
};

const AutomaticPopup: React.FC<{
  announcement: AnnouncementDTO;
  onClose: (noPrompt: boolean) => void;
}> = ({ announcement, onClose }) => {
  const [checked, setChecked] = useState(false);

  const { styles } = useStyles();

  return (
    <Modal
      title="公告"
      maskArea="body"
      open
      onCancel={() => {
        onClose(checked);
        setChecked(false);
      }}
      type="edit"
      footer={false}
      className={styles.container}
    >
      <div className="mb-xs text-center text-lg font-strong text-text">
        {announcement.title}
      </div>
      <Flex vertical gap={4}>
        <div className="text-right text-description">
          {announcement.publishTime}
        </div>
        <div
          className="text-text-secondary"
          dangerouslySetInnerHTML={{ __html: announcement.content || '' }}
        />
        <Flex justify="flex-end">
          <Checkbox
            checked={checked}
            className="text-text"
            onChange={(e) => setChecked(e.target.checked)}
          >
            我已了解，不再提示
          </Checkbox>
        </Flex>
      </Flex>
    </Modal>
  );
};

export default AutomaticPopup;
