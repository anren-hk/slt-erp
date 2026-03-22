import { useCallback, useMemo } from 'react';
import { isNil } from 'lodash-es';
import { Button, CustomCollapse, Space } from '@slt/base-ui';
import { usePrintItemListArea } from './usePrintItemListArea';
import { PictureComponent } from '../../../components/PictureComponent';
import { PrintItemControl } from '../../../components/PrintItemControl';
import { CustomTextComponent } from '../../../components/CustomTextComponent';
import type { BasicTemplateFieldInfoItem } from '../../../types';
import { EditGoodsGroupInfo } from '../editGoodsGroupInfo/EditGoodsGroupInfo';
import { ControlType, controlTypeGroupName } from '../../../constants';

/**左侧打印项列表区域 */
export const PrintItemListArea = () => {
  const {
    inputVal,
    templateFieldInfo,
    goodsGroupInfo,
    setCurrentId,
    onAddControl,
    onInputChange,
    onPressEnter,
    onSelectedPrintItem,
    checkPrintItemIsAdded,
  } = usePrintItemListArea();
  const { basicInfo, shopInfo, printInfo } = templateFieldInfo || {};

  /**商品明细 */
  const goodsDetailNode = useMemo(() => {
    return (
      <Button
        key="goodsGroupInfo"
        className="mb-sm flex w-full justify-between px-xs"
        onClick={() => {
          onSelectedPrintItem({
            label: goodsGroupInfo?.label || '',
            value: controlTypeGroupName,
            type: ControlType.Group,
            fieldList: goodsGroupInfo?.fieldList,
          });
        }}
      >
        <div className="flex w-full items-center justify-between">
          <div className="whitespace-pre-wrap text-left">商品明细</div>
          <EditGoodsGroupInfo />
        </div>
      </Button>
    );
  }, [goodsGroupInfo?.fieldList, goodsGroupInfo?.label, onSelectedPrintItem]);

  const renderItem = useCallback(
    (obj: BasicTemplateFieldInfoItem, extraNode?: React.ReactNode) => {
      if (!isNil(obj)) {
        return (
          <CustomCollapse
            title={obj?.title}
            className="!mb-0"
            wrapClassName="!mt-0 bg-transparent"
            contentClassName="!px-0"
          >
            {extraNode}
            <PrintItemControl
              onClickPrintItem={(values) =>
                onSelectedPrintItem({ ...values, type: ControlType.Basic })
              }
              checkPrintItemIsAdded={checkPrintItemIsAdded}
              list={obj?.fieldList}
            />
          </CustomCollapse>
        );
      }
    },
    [checkPrintItemIsAdded, onSelectedPrintItem],
  );

  return (
    <div className="w-[220px] overflow-auto border-r p-sm">
      <Space direction="vertical">
        {renderItem(basicInfo, goodsDetailNode)}
        {renderItem(shopInfo)}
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
