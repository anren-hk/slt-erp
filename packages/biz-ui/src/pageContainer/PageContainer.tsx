import { Flex, useDesignToken } from '@slt/base-ui';

type PageContainerProps = {
  flex?: boolean;
  children: React.ReactNode;
};

export const PageContainer = (props: PageContainerProps) => {
  const { children, flex = false } = props;
  const token = useDesignToken();

  if (flex) {
    return (
      <Flex
        vertical
        style={{ backgroundColor: token.colorBgContainer }}
        className="h-full px-sm"
      >
        {children}
      </Flex>
    );
  }

  return (
    <div
      style={{ backgroundColor: token.colorBgContainer }}
      className="h-full px-sm"
    >
      {children}
    </div>
  );
};
