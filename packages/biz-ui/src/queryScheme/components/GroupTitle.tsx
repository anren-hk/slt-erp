import clsx from 'clsx';
import { Flex, TypographyV2 } from '@slt/base-ui';

type Props = {
  title: string | React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

export const GroupTitle = (props: Props) => {
  const { title, className, children } = props;
  return (
    <Flex
      justify="space-between"
      className={clsx('mb-xs rounded-sm bg-fill-secondary px-xxs', className)}
    >
      <TypographyV2.Text className="!text-base font-[500]">
        {title}
      </TypographyV2.Text>
      {children}
    </Flex>
  );
};
