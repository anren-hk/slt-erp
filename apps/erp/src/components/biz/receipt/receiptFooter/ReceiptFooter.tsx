import { Button, Condition, Flex, Space } from '@slt/base-ui';
import type { ReceiptFooterProps } from './types';
import { useUserInfo } from '@/store/system';
import { useShowBtn } from './useShowBtn';

/**新增/编辑单据底部footer */
export const ReceiptFooter = (props: ReceiptFooterProps) => {
  const { showName = '' } = useUserInfo() || {};

  const {
    billType,
    pageType,
    detailInfo,
    saveLoading,
    saveDraftLoading,
    showAddBtn: showAddBtnProps = true,
    showEditBtn: showEditBtnProps = true,
    showSaveBtn: showSaveBtnProps = true,
    showSaveDraftBtn: showSaveDraftBtnProps = true,
    customEditBtn,
    addAuthId,
    editAuthId,
    handleCancel,
    handleSave,
    handleAdd,
    handleEdit,
    isCloudWarehouse,
  } = props;

  // TODO: situ 20250527 - 统一
  const isDetail = pageType === 'view' || pageType === 'detail';

  const createUserName = detailInfo?.createUserName ?? showName;

  const { showAddBtn, showEditBtn, showSaveBtn, showSaveDraftBtn } = useShowBtn(
    {
      showAddBtn: showAddBtnProps,
      showEditBtn: showEditBtnProps,
      showSaveBtn: showSaveBtnProps,
      showSaveDraftBtn: showSaveDraftBtnProps,
      billType,
      pageType,
      detailInfo,
    },
  );

  return (
    <Flex className="flex w-full justify-between border-t border-t-split bg-white p-sm">
      <Space className="text-text" size="middle">
        <div>制单人：{createUserName}</div>
        {detailInfo?.gmtCreate ? (
          <div>制单时间：{detailInfo?.gmtCreate}</div>
        ) : null}
        {detailInfo?.gmtModified ? (
          <div>保存时间：{detailInfo?.gmtModified}</div>
        ) : null}
      </Space>
      <Space>
        <Button size="large" onClick={handleCancel}>
          取消
        </Button>
        {isDetail ? (
          <>
            <Condition visible={showEditBtn}>
              {customEditBtn ? (
                customEditBtn
              ) : (
                <Button size="large" onClick={handleEdit} authId={editAuthId}>
                  编辑
                </Button>
              )}
            </Condition>
            <Condition visible={showAddBtn}>
              <Button
                size="large"
                type="primary"
                onClick={handleAdd}
                authId={addAuthId}
              >
                新增
              </Button>
            </Condition>
          </>
        ) : (
          <>
            <Condition visible={showSaveDraftBtn}>
              <Button
                size="large"
                onClick={() => handleSave(true)}
                loading={saveDraftLoading}
              >
                保存成草稿
              </Button>
            </Condition>
            <Condition visible={showSaveBtn}>
              <Button
                size="large"
                type="primary"
                onClick={() => {
                  handleSave();
                }}
                loading={saveLoading}
              >
                {isCloudWarehouse && showSaveDraftBtn ? '推送云仓' : '保存'}
              </Button>
            </Condition>
          </>
        )}
      </Space>
    </Flex>
  );
};
