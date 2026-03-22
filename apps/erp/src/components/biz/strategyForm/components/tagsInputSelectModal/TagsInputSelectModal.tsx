import { useCallback, useMemo, useRef } from 'react';
import type { InputWithSelectAddonProps } from '../inputWithSelectAddon/InputWithSelectAddon.types';
import {
  SelectTagModal,
  type BaseTagDTO,
  type SelectTagModalRef,
} from '@slt/biz-ui';
import { InputWithSelectAddon } from '../inputWithSelectAddon/InputWithSelectAddon';
import { type BasicTagType } from '@slt/services';

type Props = Pick<
  InputWithSelectAddonProps,
  'inputProps' | 'wrapperClassName'
> & {
  tagType: BasicTagType;
  value?: BaseTagDTO[];
  onChange?: (tags?: BaseTagDTO[]) => void;
};

export const TagsInputSelectModal = (props: Props) => {
  const { tagType, value, inputProps, wrapperClassName, onChange } = props;
  const modalRef = useRef<SelectTagModalRef>(null);

  const tagNames = useMemo(
    () => value?.map((r) => r?.label).filter((r) => !!r),
    [value],
  );

  const handleClick = useCallback(() => {
    modalRef.current?.openModal();
  }, []);

  const handleOk = useCallback(
    (tags: BaseTagDTO[]) => {
      onChange?.(tags);
    },
    [onChange],
  );

  const handleClear = useCallback(() => {
    onChange?.(undefined);
  }, [onChange]);

  return (
    <>
      <InputWithSelectAddon
        disabled
        inputProps={inputProps}
        wrapperClassName={wrapperClassName}
        value={tagNames?.join()}
        onClear={handleClear}
        onClick={handleClick}
      />
      <SelectTagModal
        ref={modalRef}
        btnText={null}
        tagType={tagType}
        selectedTags={value}
        isRequired={false}
        onOk={handleOk}
      />
    </>
  );
};
