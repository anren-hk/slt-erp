import React from 'react';
import { Tag, Typography, Flex } from '@slt/base-ui';

interface ExpirationTextProps {
  startTime: string;
  endTime: string;
  status: '长期有效' | '生效中' | '已失效' | '未开始';
}

export const ExpirationText: React.FC<ExpirationTextProps> = ({
  startTime,
  endTime,
  status,
}) => {
  const getStatusConfig = () => {
    const config = {
      长期有效: 'success',
      生效中: 'success',
      已失效: 'error',
      未开始: 'warning',
    };

    return config[status] || config.未开始;
  };

  const statusConfig = getStatusConfig();

  return (
    <Flex gap={4} align="center">
      {startTime && endTime && status !== '长期有效' ? (
        <Typography.Text>
          {startTime}~{endTime}
        </Typography.Text>
      ) : null}
      <Tag color={statusConfig}>{status}</Tag>
    </Flex>
  );
};

export default ExpirationText;
