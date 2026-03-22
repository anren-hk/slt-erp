import { formManagementStore, useFormManagementStore } from './store';

const replacer = (_key: string, value: any) => {
  if (value === '') {
    return undefined;
  }

  // 处理上传图片
  if (value?.url && value?.uid && value?.status) {
    return value.url;
  }

  return value;
};

/**
 * 判断表单是否有未保存的更改
 * @param pageId 页面id
 * @param formId 表单id
 */
const hasUnsavedChangesByForm = (pageId: string | number, formId: string) => {
  const state = formManagementStore.getState();

  const target = state.pages[pageId]?.[formId];

  if (!target) {
    return false;
  }
  return (
    JSON.stringify(target.initialValues, replacer) !==
    JSON.stringify(target.getFieldsValue() ?? {}, replacer)
  );
};

/**
 * 判断当前页面是否有未保存的更改
 * @param pageId 页面id
 * @returns {boolean} 如果页面中有任何表单有未保存的更改,则返回true;否则返回false
 */
export const hasUnsavedChangesByPage = (pageId: string | number): boolean => {
  const state = formManagementStore.getState();

  const target = state.pages[pageId];

  if (!target) {
    return false;
  }

  return Object.keys(target).some((formId) =>
    hasUnsavedChangesByForm(pageId, formId),
  );
};

/**
 * 判断是否存在未保存的更改
 * @returns {boolean} 如果任何页面有未保存的更改,则返回true;否则返回false
 */
export const hasUnsavedChanges = (): boolean => {
  const state = formManagementStore.getState();
  const { actions, ...rest } = state;

  return Object.keys(rest.pages).some((pageId) =>
    hasUnsavedChangesByPage(pageId),
  );
};

export const useFormManagementActions = () => {
  const actions = useFormManagementStore((state) => state.actions);

  return {
    ...actions,
    hasUnsavedChanges,
    hasUnsavedChangesByPage,
  };
};
