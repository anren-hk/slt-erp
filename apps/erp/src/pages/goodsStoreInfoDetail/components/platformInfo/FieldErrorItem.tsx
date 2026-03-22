import { Badge, Flex, RightOutlined, Tag, Typography } from '@slt/base-ui';
import { isValidElement, useState } from 'react';
import { twMerge } from 'tailwind-merge';

export const FieldErrorItem = (props: {
  moduleName: string;
  errors: Array<{
    name: string;
    error: string[];
  }>;
  onJumpModule: () => void;
}) => {
  const { moduleName, errors, onJumpModule } = props;

  const [collapse, setCollapse] = useState(false);

  return (
    <Flex vertical>
      <Flex
        justify="space-between"
        align="center"
        className="cursor-pointer px-xs py-xxs"
        onClick={() => onJumpModule()}
      >
        <Typography.Text className="text-base">{moduleName}</Typography.Text>
        <Flex gap={8}>
          <Badge
            count={errors?.reduce((pre, cur) => pre + cur.error.length, 0)}
          />
          <RightOutlined
            className={twMerge(
              'text-base text-description',
              collapse ? '' : 'rotate-90',
            )}
            onClick={() => setCollapse(!collapse)}
          />
        </Flex>
      </Flex>
      {!collapse ? (
        <Flex vertical gap={4} className="px-sm">
          {errors?.map((error, indx) => (
            <Flex vertical gap={4} key={indx}>
              <Typography.Text className="text-description">
                {error.name}
              </Typography.Text>
              {error.error.map((err, index) => (
                <Flex key={index}>
                  <Typography.Text className="text-description">
                    <Tag color="red">错误</Tag>
                    {isValidElement(err) ? (err as any)?.props?.children : err}
                  </Typography.Text>
                </Flex>
              ))}
            </Flex>
          ))}
        </Flex>
      ) : null}
    </Flex>
  );
};
