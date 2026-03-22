import { Modal } from 'antd';
import { hasUnsavedChangesByPage } from '../form/store/actions';
import { formManagementStore } from '../form/store/store';

const TIP_MESSAGE = '当前录入信息未保存，直接关闭会丢失信息，确认关闭吗？';

/**
 * 确认是否丢弃未保存的表单更改
 * @param pageId 页面ID或ID数组
 * @param isDelete 是否删除存储的脏数据
 * @returns 没有修改 or 是否确认丢弃更改
 */
export const unsavedChangesDiscardConfirm = async (
  pageId: string | number | Array<string | number>,
  isDelete = true,
): Promise<boolean> => {
  let isUnsaved = false;

  if (Array.isArray(pageId)) {
    isUnsaved = pageId.some((id) => hasUnsavedChangesByPage(id));
  } else {
    isUnsaved = hasUnsavedChangesByPage(pageId);
  }

  if (!isUnsaved) {
    if (Array.isArray(pageId)) {
      pageId.forEach((id) => {
        if (isDelete) {
          // 删除存储的脏数据
          formManagementStore.getState().actions.removePage(id);
        }
      });
    } else {
      if (isDelete) {
        // 删除存储的脏数据
        formManagementStore.getState().actions.removePage(pageId);
      }
    }

    return true;
  }

  return new Promise((resolve) => {
    Modal.confirm({
      title: '温馨提示',
      content: TIP_MESSAGE,
      cancelText: '取消',
      okText: '确定',
      onOk: () => {
        if (Array.isArray(pageId)) {
          pageId.forEach((id) => {
            if (isDelete) {
              // 删除存储的脏数据
              formManagementStore.getState().actions.removePage(id);
            } else {
              // 表单值设置到最新值
              formManagementStore
                .getState()
                .actions.setFormValueToLatestByPage(id);
            }
          });
        } else {
          if (isDelete) {
            // 删除存储的脏数据
            formManagementStore.getState().actions.removePage(pageId);
          } else {
            // 表单值设置到最新值
            formManagementStore
              .getState()
              .actions.setFormValueToLatestByPage(pageId);
          }
        }

        resolve(true);
      },
      onCancel: () => {
        resolve(false);
      },
    });
  });
};
