import { useCallback, useMemo } from 'react';
import type { IOption } from '@slt/base-ui';
import { SelectExceptionModal } from '@/components/biz/selectExceptionModal/SelectExceptionModal';
import type {
  SelectExceptionModalProps,
  SelectExceptionParams,
} from '@/components/biz/selectExceptionModal/SelectExceptionModal.type';
import { InputWithSelectAddon } from '../inputWithSelectAddon/InputWithSelectAddon';

type Props = {
  wrapperClassName?: string;
  value?: IOption[];
  onChange?: (tags?: IOption[]) => void;
} & Pick<SelectExceptionModalProps, 'queryTagParams' | 'selectType'>;

export const ExceptionInputSelectModal = (props: Props) => {
  const { wrapperClassName, value, onChange, ...rest } = props;

  const handleOk = useCallback(
    (obj: SelectExceptionParams, cb: () => void) => {
      const { exceptionList } = obj;
      cb();
      onChange?.(exceptionList);
    },
    [onChange],
  );

  const handleClear = useCallback(() => {
    onChange?.(undefined);
  }, [onChange]);

  const defaultSelectIds = useMemo(() => {
    return value?.map((item) => item.value);
  }, [value]);

  const labels = useMemo(() => {
    return value?.map((item) => item.label)?.join();
  }, [value]);

  return (
    <>
      <SelectExceptionModal
        isRequired={false}
        defaultSelectIds={defaultSelectIds}
        modalTitle="选择异常"
        onOk={handleOk}
        trigger={(onClick) => (
          <InputWithSelectAddon
            disabled
            wrapperClassName={wrapperClassName}
            inputProps={{ placeholder: '请选择' }}
            value={labels}
            onClear={handleClear}
            onClick={onClick}
          />
        )}
        {...rest}
      />
    </>
  );
};
