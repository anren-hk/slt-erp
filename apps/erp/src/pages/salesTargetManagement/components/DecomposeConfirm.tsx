import {
  Col,
  Form,
  Modal,
  Row,
  Switch,
  Tooltip,
  type NewFormInstance,
} from '@slt/base-ui';
import {
  AssessmentDimensionEnumObj,
  AssessmentTimeMethodEnumObj,
  type StockSaleTargetCreateParamsFormValue,
} from '../types';
import { isNil } from 'lodash-es';
import { useDetailListContext } from './targetSettingDetailTable/utils/PageContext';
import { useCallback } from 'react';

type DecomposeConfirmProps = {
  assessType?: number;
  assessDimension?: number;
  decomposeDept?: boolean;
  decomposeShop?: boolean;
  isView: boolean;
  isHasEdit: React.MutableRefObject<boolean>;
  form: NewFormInstance<StockSaleTargetCreateParamsFormValue>;
  getFormDefaultValues: (options: {
    assessDimension: number;
    isSplitToDepartment: boolean;
    isSplitToStore: boolean;
    isSplitToMonth: boolean;
  }) => void;
};

type DecomposeDeptConfirmProps = {
  isHasEdit: React.MutableRefObject<boolean>;
  isView: boolean;
  decomposeShop: boolean;
  value?: boolean;
  form: NewFormInstance<StockSaleTargetCreateParamsFormValue>;
  getFormDefaultValues: (options: {
    assessDimension: number;
    isSplitToDepartment: boolean;
    isSplitToStore: boolean;
    isSplitToMonth: boolean;
  }) => void;
  handleClearSelectedOptions: () => void;
  onChange?: (newValue: boolean) => void;
};

type DecomposeShopConfirmProps = {
  isHasEdit: React.MutableRefObject<boolean>;
  isView: boolean;
  decomposeDept: boolean;
  value?: boolean;
  form: NewFormInstance<StockSaleTargetCreateParamsFormValue>;
  getFormDefaultValues: (options: {
    assessDimension: number;
    isSplitToDepartment: boolean;
    isSplitToStore: boolean;
    isSplitToMonth: boolean;
  }) => void;
  handleClearSelectedOptions: () => void;
  onChange?: (newValue: boolean) => void;
};

type DecomposeMonthConfirmProps = {
  isHasEdit: React.MutableRefObject<boolean>;
  isView: boolean;
  value?: boolean;
  form: NewFormInstance<StockSaleTargetCreateParamsFormValue>;
  getFormDefaultValues: (options: {
    assessDimension: number;
    isSplitToDepartment: boolean;
    isSplitToStore: boolean;
    isSplitToMonth: boolean;
  }) => void;
  handleClearSelectedOptions: () => void;
  onChange?: (newValue: boolean) => void;
};

const DecomposeDeptConfirm = (props: DecomposeDeptConfirmProps) => {
  const {
    isHasEdit,
    value,
    isView,
    decomposeShop,
    form,
    getFormDefaultValues,
    handleClearSelectedOptions,
    onChange,
  } = props;

  if (decomposeShop) {
    return (
      <Tooltip title="按部门分解、按店铺分解只允许开启一个，不支持同时开启">
        <Switch value={value} disabled={decomposeShop || isView} />
      </Tooltip>
    );
  }
  return (
    <Switch
      value={value}
      disabled={decomposeShop || isView}
      onChange={(newValue) => {
        const { totalTarget, assessDimension, decomposeShop, decomposeMonth } =
          form.getFieldsValue();
        if (!isHasEdit.current && isNil(totalTarget)) {
          onChange?.(newValue);
          getFormDefaultValues({
            assessDimension,
            isSplitToDepartment: newValue,
            isSplitToStore: !!decomposeShop,
            isSplitToMonth: !!decomposeMonth,
          });
          handleClearSelectedOptions();
          return;
        }

        Modal.confirm({
          content: '请确认是否要重新设置分解维度，切换后会清空当前所填写数据？',
          onOk: () => {
            onChange?.(newValue);
            getFormDefaultValues({
              assessDimension,
              isSplitToDepartment: newValue,
              isSplitToStore: !!decomposeShop,
              isSplitToMonth: !!decomposeMonth,
            });
            handleClearSelectedOptions();
          },
          onCancel: () => {
            onChange?.(!newValue);
          },
        });
      }}
    />
  );
};

const DecomposeShopConfirm = (props: DecomposeShopConfirmProps) => {
  const {
    isHasEdit,
    isView,
    decomposeDept,
    value,
    form,
    getFormDefaultValues,
    handleClearSelectedOptions,
    onChange,
  } = props;

  if (decomposeDept) {
    return (
      <Tooltip title="按部门分解、按店铺分解只允许开启一个，不支持同时开启">
        <Switch value={value} disabled={decomposeDept || isView} />
      </Tooltip>
    );
  }
  return (
    <Switch
      value={value}
      disabled={decomposeDept || isView}
      onChange={(newValue) => {
        const { totalTarget, assessDimension, decomposeDept, decomposeMonth } =
          form.getFieldsValue();
        if (!isHasEdit.current && isNil(totalTarget)) {
          onChange?.(newValue);
          getFormDefaultValues({
            assessDimension,
            isSplitToDepartment: !!decomposeDept,
            isSplitToStore: newValue,
            isSplitToMonth: !!decomposeMonth,
          });
          handleClearSelectedOptions();
          return;
        }

        Modal.confirm({
          content: '请确认是否要重新设置分解维度，切换后会清空当前所填写数据？',
          onOk: () => {
            onChange?.(newValue);
            getFormDefaultValues({
              assessDimension,
              isSplitToDepartment: !!decomposeDept,
              isSplitToStore: newValue,
              isSplitToMonth: !!decomposeMonth,
            });
            handleClearSelectedOptions();
          },
          onCancel: () => {
            onChange?.(!newValue);
          },
        });
      }}
    />
  );
};

const DecomposeMonthConfirm = (props: DecomposeMonthConfirmProps) => {
  const {
    isHasEdit,
    value,
    isView,
    form,
    getFormDefaultValues,
    handleClearSelectedOptions,
    onChange,
  } = props;

  return (
    <Switch
      value={value}
      disabled={isView}
      onChange={(newValue) => {
        const { totalTarget, assessDimension, decomposeDept, decomposeShop } =
          form.getFieldsValue();
        if (!isHasEdit.current && isNil(totalTarget)) {
          onChange?.(newValue);
          getFormDefaultValues({
            assessDimension,
            isSplitToDepartment: !!decomposeDept,
            isSplitToStore: !!decomposeShop,
            isSplitToMonth: newValue,
          });
          handleClearSelectedOptions();
          return;
        }

        Modal.confirm({
          content: '请确认是否要重新设置分解维度，切换后会清空当前所填写数据？',
          onOk: () => {
            onChange?.(newValue);
            getFormDefaultValues({
              assessDimension,
              isSplitToDepartment: !!decomposeDept,
              isSplitToStore: !!decomposeShop,
              isSplitToMonth: newValue,
            });
            handleClearSelectedOptions();
          },
          onCancel: () => {
            onChange?.(!newValue);
          },
        });
      }}
    />
  );
};

export const DecomposeConfirm = (props: DecomposeConfirmProps) => {
  const {
    form,
    isView,
    assessType,
    assessDimension,
    decomposeDept = false,
    decomposeShop = false,
    isHasEdit,
    getFormDefaultValues,
  } = props;
  const {
    removeSelectedDepartmentAll,
    removeAllShopOptions,
    removeAllGoodOptions,
  } = useDetailListContext();
  const isCompany = assessDimension === AssessmentDimensionEnumObj.公司;
  const isDepartment = assessDimension === AssessmentDimensionEnumObj.部门;
  const isYear = assessType === AssessmentTimeMethodEnumObj.按年;

  const handleClearSelectedOptions = useCallback(() => {
    removeSelectedDepartmentAll();
    removeAllShopOptions();
    removeAllGoodOptions();
    form.setFieldValue('totalTarget', undefined);
  }, [
    removeAllGoodOptions,
    removeAllShopOptions,
    removeSelectedDepartmentAll,
    form,
  ]);

  return (
    <Row className="ml-[92px]">
      {isCompany ? (
        <Col span={3}>
          <Form.Item
            label="分解到部门"
            name="decomposeDept"
            initialValue={false}
          >
            <DecomposeDeptConfirm
              isHasEdit={isHasEdit}
              isView={isView}
              decomposeShop={decomposeShop}
              form={form}
              getFormDefaultValues={getFormDefaultValues}
              handleClearSelectedOptions={handleClearSelectedOptions}
            />
          </Form.Item>
        </Col>
      ) : null}
      {isCompany || isDepartment ? (
        <Col span={3}>
          <Form.Item
            label="分解到店铺"
            name="decomposeShop"
            initialValue={false}
          >
            <DecomposeShopConfirm
              isHasEdit={isHasEdit}
              isView={isView}
              decomposeDept={decomposeDept}
              form={form}
              getFormDefaultValues={getFormDefaultValues}
              handleClearSelectedOptions={handleClearSelectedOptions}
            />
          </Form.Item>
        </Col>
      ) : null}
      {isYear ? (
        <Col span={4}>
          <Form.Item
            label="分解到月份"
            name="decomposeMonth"
            initialValue={isCompany}
          >
            <DecomposeMonthConfirm
              isHasEdit={isHasEdit}
              isView={isView}
              form={form}
              getFormDefaultValues={getFormDefaultValues}
              handleClearSelectedOptions={handleClearSelectedOptions}
            />
          </Form.Item>
        </Col>
      ) : null}
    </Row>
  );
};
