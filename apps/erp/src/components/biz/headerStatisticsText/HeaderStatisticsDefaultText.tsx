import { Typography } from '@slt/base-ui';
import { isNil } from 'lodash-es';

/** 统一表头统计文字样式（非数字） */
export const HeaderStatisticsDefaultText = ({
  text,
  ellipsis = false,
}: {
  text?: string | null;
  ellipsis?: boolean;
}) => {
  if (isNil(text)) {
    return null;
  }

  return (
    <Typography.Text
      className={
        ellipsis
          ? 'max-w-[350px] text-base font-strong'
          : 'w-[350px] text-base font-strong'
      }
      ellipsis={ellipsis ? { tooltip: text } : false}
    >
      {text}
    </Typography.Text>
  );
};
