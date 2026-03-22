import { Flex, Typography } from '@slt/base-ui';
import { twMerge } from 'tailwind-merge';

interface Props {
  type: 'success' | 'error';
  title: string;
  value?: number;
  onClick?: () => void;
}

export const DataContent = (props: Props) => {
  const { title, value, type, onClick } = props;

  return (
    <Flex
      vertical
      className={twMerge('w-[100px]', onClick ? 'cursor-pointer' : '')}
      onClick={onClick}
    >
      <Typography.Text
        className={twMerge(
          'text-center text-lg font-strong',
          type === 'success' ? 'text-blue-6' : 'text-red-5',
        )}
      >
        {value ?? '-'}
      </Typography.Text>
      <Typography.Text className="text-center text-description">
        {title}
      </Typography.Text>
    </Flex>
  );
};
