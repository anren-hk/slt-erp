import { useCallback } from 'react';
import { isNil } from 'lodash-es';
import { Form, type EditableTableColumnType } from '@slt/base-ui';
import type { NewErrorDataDTO, NewResultGoodsDTO } from '../receipt/types';
import {
  getTypeElevenColumns,
  getTypeSixColumns,
  getTypeThirtyOneColumns,
  getTypeThreeColumns,
  getTypeTwoColumns,
} from '../receipt/columns';
import { ReasonInfoEditableTable } from '../receipt/components/reasonInfoEditableTable/ReasonInfoEditableTable';
import { ErrorResultCheckedType, type CheckResultDTO } from '@slt/services';
import { ReasonInfo } from '../receipt/components/reasonInfo/ReasonInfo';
import type { GlobalFailedReasonContentProps } from './types';
import { useSaveFailedReasonContent } from './useSaveFailedReasonContent';

export const GlobalFailedReasonContent = (
  props: GlobalFailedReasonContentProps,
) => {
  const {
    form,
    defaultShowTips = true,
    costPriceOfDeliveryForm,
    resultInfoList,
    errorTitle,
    isShowTitle,
    onRowDataChange,
  } = useSaveFailedReasonContent(props);

  /**错误信息展示-存在表单情况
   * type=31,商品没有出库成本价，需要填写固定成本价
   */
  const renderCostPriceOfDeliveryForm = useCallback(
    (startNum: number, errorData?: NewErrorDataDTO) => {
      const { errorMsg, goodsList } = errorData || {};
      /**需要填写的表单排在第一位 */
      const newErrorMsg = `${startNum}、${errorMsg}`;
      const columns = getTypeThirtyOneColumns();
      return (
        <Form
          form={form}
          enableUnsavedWarning
          id="renderCostPriceOfDeliveryForm"
        >
          <Form.Item
            label=""
            name="goodsList"
            style={{ marginBottom: 12 }}
            rules={[
              {
                validator: (_, list: NewResultGoodsDTO[]) => {
                  const hasEmptyField = list?.some((item) =>
                    isNil(item.handWriteCostPrice),
                  );
                  return hasEmptyField
                    ? Promise.reject(new Error('存在必填项未填写'))
                    : Promise.resolve();
                },
              },
            ]}
          >
            <ReasonInfoEditableTable
              errorMsg={newErrorMsg}
              columns={columns as EditableTableColumnType<NewResultGoodsDTO>[]}
              dataSource={goodsList}
              onRowDataChange={onRowDataChange}
            />
          </Form.Item>
        </Form>
      );
    },
    [form, onRowDataChange],
  );

  /**错误信息展示 */
  const renderResultInfoNode = useCallback(
    (startNum: number, list: CheckResultDTO[]) => {
      return list?.map((item, idx) => {
        const { type, errorData } = item;
        const { errorMsg, goodsList, billList, financeStatementVOList } =
          errorData || {};
        const newErrorMsg = `${idx + startNum}、${errorMsg}`;
        if (type === ErrorResultCheckedType.TypeTwo) {
          return (
            <ReasonInfo
              key={idx}
              errorMsg={newErrorMsg}
              columns={getTypeTwoColumns({
                needOperation: false,
                showIndex: true,
              })}
              dataSource={billList}
            />
          );
        } else if (type === ErrorResultCheckedType.TypeSix) {
          return (
            <ReasonInfo
              key={idx}
              errorMsg={newErrorMsg}
              columns={getTypeSixColumns()}
              dataSource={billList}
            />
          );
        } else if (type === ErrorResultCheckedType.TypeEleven) {
          return (
            <ReasonInfo
              key={idx}
              errorMsg={newErrorMsg}
              columns={getTypeElevenColumns()}
              dataSource={financeStatementVOList}
            />
          );
        } else {
          const columns = !isNil(goodsList) ? getTypeThreeColumns() : undefined;
          return (
            <ReasonInfo
              key={idx}
              errorMsg={newErrorMsg}
              columns={columns}
              dataSource={goodsList}
            />
          );
        }
      });
    },
    [],
  );

  return (
    <>
      {isShowTitle && defaultShowTips ? (
        <div className="pb-sm">{errorTitle}</div>
      ) : null}
      {costPriceOfDeliveryForm
        ? renderCostPriceOfDeliveryForm(1, costPriceOfDeliveryForm)
        : null}
      {renderResultInfoNode(costPriceOfDeliveryForm ? 2 : 1, resultInfoList)}
    </>
  );
};
