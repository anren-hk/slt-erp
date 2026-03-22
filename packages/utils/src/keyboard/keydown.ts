/***本工具函数作为处理键盘事件
 * 当用户在搜索表单中按下Enter键时，触发查询操作
 * @param e 键盘事件对象
 * @param form 搜索表单元素
 * @param handleQueryClick 查询点击处理函数
 * @param id 搜索表单所在得根元素id
 ***/
export const handleSearchFormKeyDown = (
  e: React.KeyboardEvent,
  form: { submit: () => void },
  handleQueryClick: () => void,
  id: string,
) => {
  if (e.key !== 'Enter' || (e as any).isComposing) {
    return;
  }

  const target = e.target as HTMLElement | null;
  if (!target) {
    return;
  }

  const block = !!target.closest('[data-enter-submit="false"]');
  if (block) {
    return;
  }

  const force = !!target.closest('[data-enter-submit="true"]');
  const textareaEl = target.closest('textarea');
  if (textareaEl) {
    return;
  }

  const interactiveExcluded = target.closest(
    '.ant-picker, .ant-select, .ant-cascader, .ant-mentions',
  );
  const modalOrDrawer = target.closest('.ant-modal, .ant-drawer');
  const formRoot = target.closest(`#${id}`);
  const inOwnModal =
    !!modalOrDrawer && !!formRoot && modalOrDrawer.contains(formRoot);

  if ((interactiveExcluded || (modalOrDrawer && !inOwnModal)) && !force) {
    return;
  }

  const inputEl = target.closest('input');
  let allow = false;
  if (inputEl) {
    const t = (inputEl.getAttribute('type') || 'text').toLowerCase();
    allow = [
      'text',
      'search',
      'tel',
      'email',
      'url',
      'password',
      'number',
    ].includes(t);
  } else {
    const hasRoleTextbox =
      target.getAttribute('role') === 'textbox' ||
      !!target.closest('[role="textbox"]');
    const editable =
      target.isContentEditable || !!target.closest('[contenteditable="true"]');
    allow = hasRoleTextbox || editable;
  }
  if (!allow && !force) {
    return;
  }

  e.preventDefault();
  e.stopPropagation();
  handleQueryClick();
  form.submit();
};
