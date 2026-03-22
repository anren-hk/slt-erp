import { Select } from '../select/Select';
import { forwardRef, useCallback, useEffect } from 'react';
import type { StrOption } from '../select/apiSelect/ApiSelect.types';

type Props = {
  formItemNameOptions: StrOption[];
  disabled?: boolean;
  // initialName?: string;
  selectedName?: string;
  setSelectedName: (name: string) => void;
  value?: string;
  onChange?: (value: string) => void;
};

export const FormItemLabelSelect = forwardRef((props: Props, ref) => {
  const {
    formItemNameOptions,
    // initialName,
    disabled,
    value,
    selectedName,
    setSelectedName,
    onChange,
  } = props;

  // const initialFormItemName = useMemo(() => {
  //   return initialName ?? formItemNameOptions?.[0]?.value;
  // }, [initialName, formItemNameOptions]);

  const handleFormItemNameChange = useCallback(
    (name: string) => {
      setSelectedName(name);
      onChange?.(name);
    },
    [onChange, setSelectedName],
  );

  useEffect(() => {
    if (value) {
      setSelectedName(value);
    }
  }, [value, setSelectedName]);

  // useEffect(() => {
  //   if (formItemNameOptions.length) {
  //     // 查询条件配置内容改变，重置选中的label
  //     setSelectedName(initialFormItemName);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [formItemNameOptions]);

  return (
    <Select
      ref={ref}
      placeholder=""
      allowClear={false}
      options={formItemNameOptions}
      value={selectedName}
      disabled={disabled}
      onChange={handleFormItemNameChange}
    />
  );
});
