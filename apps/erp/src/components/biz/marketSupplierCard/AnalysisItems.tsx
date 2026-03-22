import {
  Flex,
  Typography,
  type TextProps,
  type TitleProps,
} from '@slt/base-ui';
import type { RawValue } from '@slt/utils';

type Props = {
  titleProps?: TitleProps;
  textProps?: TextProps;
  list: Array<{
    label: string;
    content?: RawValue;
  }>;
};

export const AnalysisItems = (props: Props) => {
  const { list, titleProps, textProps } = props;

  return (
    <>
      {list.map((r) => {
        return (
          <Flex key={r.label} vertical align="center" justify="end">
            <Typography.Title
              className="item-number !mb-xxs !text-warning"
              level={4}
              {...titleProps}
            >
              {r?.content ?? '-'}
            </Typography.Title>
            <Typography.Text
              className="item-label"
              type="secondary"
              {...textProps}
            >
              {r.label}
            </Typography.Text>
          </Flex>
        );
      })}
    </>
  );
};
