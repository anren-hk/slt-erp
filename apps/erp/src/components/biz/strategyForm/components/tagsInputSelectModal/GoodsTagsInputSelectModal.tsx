import { useCallback, useMemo } from 'react';
import type { InputWithSelectAddonProps } from '../inputWithSelectAddon/InputWithSelectAddon.types';
import { SelectGoodsTagModal, type BaseGoodsTagDTO } from '@slt/biz-ui';
import { InputWithSelectAddon } from '../inputWithSelectAddon/InputWithSelectAddon';

type Props = Pick<
  InputWithSelectAddonProps,
  'inputProps' | 'wrapperClassName'
> & {
  value?: BaseGoodsTagDTO[];
  onChange?: (tags?: BaseGoodsTagDTO[]) => void;
};

export const GoodsTagsInputSelectModal = (props: Props) => {
  const { value, inputProps, wrapperClassName, onChange } = props;

  const tagNames = useMemo(
    () => value?.map((r) => r?.label).filter((r) => !!r),
    [value],
  );

  const handleOk = useCallback(
    (tags: BaseGoodsTagDTO[]) => {
      onChange?.(tags);

      return true;
    },
    [onChange],
  );

  return (
    <>
      <SelectGoodsTagModal
        selectedTags={value}
        isRequired={false}
        trigger={
          <InputWithSelectAddon
            disabled
            inputProps={inputProps}
            wrapperClassName={wrapperClassName}
            value={tagNames?.join()}
          />
        }
        onOk={handleOk}
      />
    </>
  );
};
