import type { FormInstance } from '@slt/base-ui';
import { Form } from '@slt/base-ui';
import { getPinyinInitials } from '@slt/utils';

export const useGenSpellCode = (form: FormInstance, name: string) => {
  const genName = Form.useWatch(name, form);

  const onGenSpellCode = () => {
    if (genName) {
      form.setFieldsValue({ spellCode: getPinyinInitials(genName) });
    }
  };

  return {
    onGenSpellCode,
  };
};
