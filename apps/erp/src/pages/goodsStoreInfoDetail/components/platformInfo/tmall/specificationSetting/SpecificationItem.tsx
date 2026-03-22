import { Checkbox, Flex, GoodsImage, Typography } from '@slt/base-ui';
import type { TmallDarwinSkuFormValues } from '../type';
import { twMerge } from 'tailwind-merge';
import { CombinationSpecificationSetting } from '../combinationSpecificationSetting/CombinationSpecificationSetting';

export interface Props {
  isCombo: boolean;
  data: TmallDarwinSkuFormValues['productSpec'][number];
  groupData: Extract<
    TmallDarwinSkuFormValues['productSpec'][number],
    { isGroup: true }
  >[];
  checked: boolean;
  categoryId: string;
  onCheckedChange: (checked: boolean) => void;
  onAddCombo: (
    list: Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[],
  ) => void;
}

export const SpecificationItem = (props: Props) => {
  const {
    isCombo,
    categoryId,
    data,
    checked,
    groupData,
    onCheckedChange,
    onAddCombo,
  } = props;

  return (
    <Flex
      align="center"
      justify="space-between"
      gap={12}
      className={twMerge(
        'h-[32px] cursor-pointer px-xs',
        data.isGroup && 'rounded-xs border border-solid border-border',
        checked && 'border-primary-border bg-primary-bg',
      )}
      onClick={() => {
        onCheckedChange(!checked);
      }}
    >
      <Flex align="center" gap={8} className="w-0 flex-1">
        <Checkbox checked={checked} />
        {data.isGroup ? (
          <Typography.Text className="font-strong">组合</Typography.Text>
        ) : (
          <GoodsImage
            src={data.cspuImg}
            width={32}
            height={32}
            className="object-cover"
            preview={false}
          />
        )}
        <Typography.Text className="w-0 flex-1" ellipsis={{ tooltip: true }}>
          {data.name}
        </Typography.Text>
      </Flex>
      {isCombo ? (
        <CombinationSpecificationSetting
          categoryId={categoryId}
          data={data}
          groupData={groupData}
          onSuccess={onAddCombo}
        />
      ) : null}
    </Flex>
  );
};
