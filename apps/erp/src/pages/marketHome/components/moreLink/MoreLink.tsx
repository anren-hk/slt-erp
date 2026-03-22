import { Flex, RightOutlined, useDesignToken } from '@slt/base-ui';

type MoreLinkProps = {
  showText?: boolean;
  text?: string;
  onClick?: () => void;
};

export const MoreLink = (props: MoreLinkProps) => {
  const { text = '更多', showText = true, onClick } = props;

  const token = useDesignToken();

  return (
    <Flex
      gap={8}
      style={{ fontSize: token.fontSizeSM, cursor: 'pointer' }}
      align="center"
      className="more-link"
      onClick={onClick}
    >
      {showText ? (
        <span style={{ color: token.colorTextDescription }}>{text}</span>
      ) : null}
      <RightOutlined style={{ color: token.colorTextDescription }} />
    </Flex>
  );
};
