import { Flex, Image, Typography } from '@slt/base-ui';
import type { BasicPlatformRolloutSupportTypesVO } from '@slt/services';
import { twMerge } from 'tailwind-merge';

export type PlatformRadioGroupProps = {
  platformOptions: Array<BasicPlatformRolloutSupportTypesVO> | undefined;
  value?: string | string[];
  onSelect: (key: string) => void;
  multiple?: boolean;
};

export const PlatformRadioGroup = (props: PlatformRadioGroupProps) => {
  const { platformOptions, value, onSelect, multiple = false } = props;

  const isSelected = (key: string) => {
    if (!value) {
      return false;
    }

    if (multiple && Array.isArray(value)) {
      /**
       * 多选
       */
      return value.includes(key);
    } else {
      /**
       * 单选
       */
      return value === key;
    }
  };

  return (
    <div className="grid grid-cols-6 gap-sm">
      {platformOptions?.map((r) => {
        return (
          <Flex
            key={r.value}
            className={twMerge(
              'cursor-pointer rounded-lg border border-solid border-transparent p-md hover:bg-layout',
              isSelected(r.key) &&
                'border-primary bg-primary-bg hover:bg-primary-bg',
            )}
            vertical
            gap={8}
            align="center"
            onClick={() => onSelect(r.key)}
          >
            <Image src={r.extra} preview={false} width={48} height={48} />
            <Typography.Text type="secondary">{r.value}</Typography.Text>
          </Flex>
        );
      })}
    </div>
  );
};
