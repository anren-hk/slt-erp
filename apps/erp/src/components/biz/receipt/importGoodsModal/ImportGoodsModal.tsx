import { LinkButton } from '@slt/base-ui';
import { ImportButton } from '@slt/biz-ui';
import { useCheckGoodsMaxNum } from '@/hooks/bizHooks';
import { useImportGoodsModal } from './useImportGoodsModal';
import { ImportResultModal } from './components/importResultModal/ImportResultModal';
import type { ImportGoodsModalProps } from './types';

/**单据-导入商品 */
export const ImportGoodsModal = (props: ImportGoodsModalProps) => {
  const {
    title = '导入',
    importLoading,
    importResult,
    selectedNum = 0,
    maxNum,
    beforeTrigger,
    handleImport,
    onCloseResultModal,
    getImportTemplateUrl,
    ...rest
  } = useImportGoodsModal(props);

  const { checkBeforeClick } = useCheckGoodsMaxNum({
    selectedNum,
    maxNum,
  });

  return (
    <>
      <ImportButton
        title={title}
        getTemplateUrl={getImportTemplateUrl}
        loading={importLoading}
        customImportElement={(openModal) => {
          return (
            <LinkButton
              sceneType="add"
              onClick={async () => {
                const result = beforeTrigger ? await beforeTrigger() : true;
                result && checkBeforeClick(openModal);
              }}
            >
              导入商品
            </LinkButton>
          );
        }}
        onOk={handleImport}
        {...rest}
      />
      <ImportResultModal
        importLoading={importLoading}
        importResult={importResult}
        onClose={onCloseResultModal}
      />
    </>
  );
};
