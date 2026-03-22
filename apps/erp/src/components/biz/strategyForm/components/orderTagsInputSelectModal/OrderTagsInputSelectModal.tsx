import { SelectOrderTagsModal } from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal';
import { InputWithSelectAddon } from '../inputWithSelectAddon/InputWithSelectAddon';
import type { IOption } from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import type {
  SelectOrderTagsModalProps,
  SelectOrderTagsParams,
} from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal.types';

type Props = {
  wrapperClassName?: string;
  value?: IOption[];
  onChange?: (tags?: IOption[]) => void;
} & Pick<
  SelectOrderTagsModalProps,
  'queryTagParams' | 'addBtnText' | 'removeBtnText'
>;

export const OrderTagsInputSelectModal = (props: Props) => {
  const {
    wrapperClassName,
    value,
    queryTagParams,
    addBtnText,
    removeBtnText,
    onChange,
  } = props;

  const handleOk = useCallback(
    (params: SelectOrderTagsParams, cb: () => void) => {
      const { tagIds, tagNames } = params;
      const options = tagIds.map((id, idx) => ({
        label: tagNames[idx] || '',
        value: id,
      }));
      cb();
      onChange?.(options);
    },
    [onChange],
  );

  const handleClear = useCallback(() => {
    onChange?.(undefined);
  }, [onChange]);

  const defaultIds = useMemo(
    () => value?.map((r) => String(r.value || '')),
    [value],
  );
  const inputValue = useMemo(
    () => value?.map((r) => r.label || '').join(),
    [value],
  );

  return (
    <>
      <SelectOrderTagsModal
        isOrderStrategy
        defaultIds={defaultIds}
        isRequired={false}
        queryTagParams={queryTagParams}
        addBtnText={addBtnText}
        removeBtnText={removeBtnText}
        onAdd={handleOk}
        trigger={(onClick) => (
          <InputWithSelectAddon
            disabled
            wrapperClassName={wrapperClassName}
            inputProps={{ placeholder: '请选择' }}
            value={inputValue}
            onClear={handleClear}
            onClick={onClick}
          />
        )}
      />
    </>
  );
};
