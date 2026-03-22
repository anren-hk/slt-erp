import { useCallback, useMemo } from 'react';
import { isNil } from 'lodash-es';
import { CustomCollapse, Space } from '@slt/base-ui';
import { usePrintItemListArea } from './usePrintItemListArea';
import { PictureComponent } from '../../../components/PictureComponent';
import { PrintItemControl } from '../../../components/PrintItemControl';
import { PrintTableColumnControl } from './components/PrintTableColumnControl';
import { CustomTextComponent } from '../../../components/CustomTextComponent';
import type { BasicTemplateFieldInfoItem } from '../../../types';

/**左侧打印项列表区域 */
export const PrintItemListArea = () => {
  const {
    inputVal,
    templateFieldInfo,
    setCurrentId,
    onAddControl,
    onInputChange,
    onPressEnter,
    onSelectedPrintItem,
    checkPrintItemIsAdded,
    onClickTableColumnsItem,
    checkTableColumnsIsAdded,
  } = usePrintItemListArea();

  const { goodsInfo, orderInfo, shopInfo, printInfo, receiverInfo } =
    templateFieldInfo || {};

  const commonProps = useMemo(() => {
    return {
      onClickPrintItem: onSelectedPrintItem,
      checkPrintItemIsAdded,
    };
  }, [checkPrintItemIsAdded, onSelectedPrintItem]);

  const renderTableItem = useCallback(
    (obj: BasicTemplateFieldInfoItem) => {
      if (!isNil(obj)) {
        return (
          <CustomCollapse
            title={obj?.title}
            className="!mb-0"
            wrapClassName="!mt-0 bg-transparent"
            contentClassName="!px-0"
          >
            <PrintTableColumnControl
              list={obj?.fieldList}
              onClickTableColumnsItem={onClickTableColumnsItem}
              checkTableColumnsIsAdded={checkTableColumnsIsAdded}
            />
          </CustomCollapse>
        );
      }
    },
    [checkTableColumnsIsAdded, onClickTableColumnsItem],
  );

  const renderItem = useCallback(
    (obj: BasicTemplateFieldInfoItem) => {
      if (!isNil(obj)) {
        return (
          <CustomCollapse
            title={obj?.title}
            className="!mb-0"
            wrapClassName="!mt-0 bg-transparent"
            contentClassName="!px-0"
          >
            <PrintItemControl {...commonProps} list={obj?.fieldList} />
          </CustomCollapse>
        );
      }
    },
    [commonProps],
  );

  return (
    <div className="w-[220px] overflow-auto border-r p-sm">
      <Space direction="vertical">
        {renderTableItem(goodsInfo)}
        {renderItem(orderInfo)}
        {renderItem(shopInfo)}
        {renderItem(receiverInfo)}
        {renderItem(printInfo)}
        <CustomTextComponent
          inputVal={inputVal}
          onInputChange={onInputChange}
          onPressEnter={onPressEnter}
        />
        <PictureComponent
          setCurrentId={setCurrentId}
          onAddControl={onAddControl}
        />
      </Space>
    </div>
  );
};
