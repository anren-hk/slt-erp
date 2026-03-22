import type { FormInstance } from 'antd';
import { Form } from 'antd';
import type { ReactNode } from 'react';
import { Children } from 'react';

export const getCanFocusFirstComponentsName = (
  form: FormInstance,
  children?: ReactNode,
): string | undefined => {
  const childrenArray = Children.toArray(children);
  for (const child of childrenArray) {
    const formName = child?.props?.name;
    // 找到 form 下面能被聚焦的 item 并且返回对应的 name
    if (
      child?.type === Form.Item &&
      formName &&
      form.getFieldInstance(formName)?.focus &&
      // 判断当前递归到的form item下的组件是否被禁用 若 disabled === true 则不反悔 反之 为 false或者undefined都可以
      !child?.props?.children?.props?.disabled
    ) {
      return formName;
    } else {
      const name = getCanFocusFirstComponentsName(form, child?.props?.children);

      if (name) {
        return name;
      }
    }
  }

  return undefined;
};
