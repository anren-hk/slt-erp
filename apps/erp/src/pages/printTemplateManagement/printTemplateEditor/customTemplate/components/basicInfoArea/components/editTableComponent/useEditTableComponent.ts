import { useCallback, useMemo, useState } from 'react';
import { cloneDeep } from 'lodash-es';
import { onPxToMm } from '@/utils/fnUtils';
import { retainNumberFourDecimal } from '@slt/base-utils';
import { msgWarn } from '@slt/base-ui';
import { useCustomTemplateContext } from '../../../../context/PageContext';
import { useUpdateTableColumn } from '../../../../hooks/useUpdateTableColumn';
import type {
  ControlInfo,
  BasicFieldDTO,
} from '@/pages/printTemplateManagement/printTemplateEditor/types';
import { minColumnWidth } from '@/pages/printTemplateManagement/printTemplateEditor/constants';

export const useEditTableComponent = () => {
  const [visible, setVisible] = useState(false);
  const [controlInfo, setControlInfo] = useState<ControlInfo | undefined>(
    undefined,
  );
  const [checkedColumns, setCheckedColumns] = useState<string[]>([]);

  const { currentId, controlList, templateFieldInfo, onAttributeChange } =
    useCustomTemplateContext();
  const { onAddColumn, onDelColumn } = useUpdateTableColumn();

  const columnsOptions = useMemo(
    () => templateFieldInfo?.goodsInfo?.fieldList,
    [templateFieldInfo?.goodsInfo?.fieldList],
  );

  const showModal = useCallback(() => {
    const currentControlInfo = controlList?.find(
      (item) => item.id === currentId,
    );
    if (currentControlInfo) {
      const currentColumns =
        currentControlInfo?.header?.map((item) => item.value) || [];
      setCheckedColumns(currentColumns);
      setControlInfo(currentControlInfo);
      setVisible(true);
    }
  }, [controlList, currentId]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    setControlInfo(undefined);
  }, []);

  const handleOk = useCallback(() => {
    if (currentId && controlInfo) {
      onAttributeChange(currentId, controlInfo);
      handleCancel();
    }
  }, [controlInfo, currentId, handleCancel, onAttributeChange]);

  const onCheckboxChange = useCallback(
    (checked: boolean, obj: BasicFieldDTO) => {
      if (controlInfo) {
        const { header = [] } = controlInfo || {};
        let newCheckedColumns = checkedColumns;
        if (checked) {
          /**添加列 */
          newCheckedColumns = [...checkedColumns, obj.value];
          const result = onAddColumn(obj, controlInfo);
          setControlInfo(result);
        } else {
          /**删除列-至少保留一列*/
          if (header?.length > 1) {
            newCheckedColumns = newCheckedColumns?.filter(
              (item) => item !== obj.value,
            );
            const result = onDelColumn(obj, controlInfo);
            setControlInfo(result);
          } else {
            msgWarn('表格至少保留一列');
          }
        }

        setCheckedColumns(newCheckedColumns);
      }
    },
    [checkedColumns, controlInfo, onAddColumn, onDelColumn],
  );

  /**删除列 */
  const handleDeleteColumn = useCallback(
    (obj: ControlInfo) => {
      if (obj && controlInfo) {
        const newCheckedColumns = checkedColumns?.filter(
          (item) => item !== obj.value,
        );
        const result = onDelColumn(obj, controlInfo);
        setControlInfo(result);
        setCheckedColumns(newCheckedColumns);
      }
    },
    [checkedColumns, controlInfo, onDelColumn],
  );

  /**改变列位置 */
  const handleColumnPositionChange = useCallback(
    (preIdx: number, nextIdx: number) => {
      if (controlInfo) {
        const newControlInfo = cloneDeep(controlInfo);
        const { header = [], body = [] } = newControlInfo || {};
        const currentHeaderColumn = header[preIdx];
        const currentBodyColumn = body[preIdx];
        header.splice(preIdx, 1);
        header.splice(nextIdx, 0, currentHeaderColumn);
        body.splice(preIdx, 1);
        body.splice(nextIdx, 0, currentBodyColumn);
        setControlInfo(newControlInfo);
      }
    },
    [controlInfo],
  );

  /**拖拽列宽 */
  const handleColumnWidthChange = useCallback(
    (currentIdx: number, columnWidth: number) => {
      if (controlInfo) {
        const newControlInfo = cloneDeep(controlInfo);
        const { header = [], body = [] } = newControlInfo || {};
        const newColumnWidth = onPxToMm(Math.abs(columnWidth));

        const currentHeaderColumn = header[currentIdx];
        const currentBodyColumn = body[currentIdx];
        const nextHeaderColumn = header[currentIdx + 1];
        const nextBodyColumn = body[currentIdx + 1];

        let currentColumnWidth = currentHeaderColumn?.style?.width;
        let nextColumnWidth = nextHeaderColumn?.style?.width;

        if (columnWidth > 0) {
          /**往右拖拽*/
          currentColumnWidth = retainNumberFourDecimal(
            currentColumnWidth + newColumnWidth,
          );
          nextColumnWidth = retainNumberFourDecimal(
            nextColumnWidth - newColumnWidth,
          );
          /**最小列宽判断 */
          if (nextColumnWidth < minColumnWidth) {
            nextColumnWidth = minColumnWidth;
            currentColumnWidth = retainNumberFourDecimal(
              currentHeaderColumn?.style?.width +
              nextHeaderColumn?.style?.width -
              minColumnWidth,
            );
          }
        } else if (columnWidth < 0) {
          /**往左拖拽*/
          currentColumnWidth = retainNumberFourDecimal(
            currentColumnWidth - newColumnWidth,
          );
          nextColumnWidth = retainNumberFourDecimal(
            nextColumnWidth + newColumnWidth,
          );

          /**最小列宽判断 */
          if (currentColumnWidth < minColumnWidth) {
            currentColumnWidth = minColumnWidth;
            nextColumnWidth = retainNumberFourDecimal(
              nextHeaderColumn?.style?.width +
              currentHeaderColumn?.style?.width -
              minColumnWidth,
            );
          }
        }

        currentHeaderColumn.style.width = currentColumnWidth;
        currentBodyColumn.style.width = currentColumnWidth;
        nextHeaderColumn.style.width = nextColumnWidth;
        nextBodyColumn.style.width = nextColumnWidth;

        header[currentIdx] = currentHeaderColumn;
        header[currentIdx + 1] = nextHeaderColumn;
        body[currentIdx] = currentBodyColumn;
        body[currentIdx + 1] = nextBodyColumn;

        setControlInfo({
          ...newControlInfo,
          header,
          body,
        });
      }
    },
    [controlInfo],
  );

  /**修改列名 */
  const handleEditColumnName = useCallback(
    (idx: number, value: string) => {
      if (controlInfo) {
        const newControlInfo = cloneDeep(controlInfo);
        const { header = [] } = newControlInfo || {};
        header[idx].reName = value;
        setControlInfo({
          ...newControlInfo,
          header,
        });
      }
    },
    [controlInfo],
  );

  return {
    visible,
    controlInfo,
    columnsOptions,
    checkedColumns,
    showModal,
    handleCancel,
    handleOk,
    onCheckboxChange,
    handleDeleteColumn,
    handleColumnPositionChange,
    handleColumnWidthChange,
    handleEditColumnName,
  };
};
