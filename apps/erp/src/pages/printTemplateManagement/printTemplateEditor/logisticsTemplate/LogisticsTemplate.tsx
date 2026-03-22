import { useMemo } from 'react';
import { Button, Space, Spin } from '@slt/base-ui';
import { useLogisticsTemplate } from './hooks/useLogisticsTemplate';
import { TemplateForm } from './components/templateForm/TemplateForm';
import { PrintItemListArea } from './components/printItemListArea/PrintItemListArea';
import { PreviewArea } from './components/previewArea/PreviewArea';
import { BasicInfoArea } from './components/basicInfoArea/BasicInfoArea';
import type { LogisticsTemplateProps } from './types';
import { LogisticsTemplateContextProvider } from './context/PageContext';

export const LogisticsTemplate = (props: LogisticsTemplateProps) => {
  const {
    loading,
    saveLoading,
    form,
    templateInfo,
    controlList,
    currentId,
    templateFieldInfo,
    printerList,
    goodsGroupInfo,
    onRefreshPrinter,
    onValuesChange,
    setCurrentId,
    onAttributeChange,
    onDeleteControl,
    onAddControl,
    handleClear,
    handleCancel,
    handleSave,
    updateGoodsDetailInfo,
  } = useLogisticsTemplate(props);

  const values = useMemo(
    () => ({
      form,
      templateInfo,
      templateFieldInfo,
      currentId,
      controlList,
      printerList,
      goodsGroupInfo,
      onRefreshPrinter,
      onValuesChange,
      setCurrentId,
      onAttributeChange,
      onAddControl,
      onDeleteControl,
      updateGoodsDetailInfo,
    }),
    [
      form,
      templateInfo,
      templateFieldInfo,
      currentId,
      controlList,
      printerList,
      goodsGroupInfo,
      onRefreshPrinter,
      onValuesChange,
      setCurrentId,
      onAttributeChange,
      onAddControl,
      onDeleteControl,
      updateGoodsDetailInfo,
    ],
  );
  return (
    <LogisticsTemplateContextProvider value={values}>
      <div className="flex h-full w-full flex-col justify-center bg-white">
        {loading ? (
          <Spin spinning={loading} />
        ) : (
          <>
            <div className="flex flex-1 flex-col overflow-hidden px-sm pt-sm">
              <TemplateForm />
              <div className="flex flex-1 overflow-hidden border">
                <PrintItemListArea />
                <PreviewArea />
                <BasicInfoArea />
              </div>
            </div>
            <div className="flex justify-end px-sm py-xs">
              <Space>
                <Button onClick={handleCancel}>取消</Button>
                <Button onClick={handleClear}>清空</Button>
                <Button
                  onClick={handleSave}
                  type="primary"
                  loading={saveLoading}
                >
                  保存
                </Button>
              </Space>
            </div>
          </>
        )}
      </div>
    </LogisticsTemplateContextProvider>
  );
};
