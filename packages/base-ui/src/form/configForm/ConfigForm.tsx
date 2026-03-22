import { Col, Row } from 'antd';
import type { NamePath, StoreValue } from 'antd/lib/form/interface';
import { get, isArray } from 'lodash-es';
import { useValueTypeMap } from '../../hooks/useValueTypeMap';
import { Form } from '../baseForm/BaseForm';
import type {
  ConfigFormProps,
  FormItemConfigDTO,
  FormItemConfigType,
  ItemUpdateConfig,
} from './ConfigForm.types';
import {
  DEFAULT_COL_GUTTER,
  DEFAULT_COL_OFFSET,
  DEFAULT_PROPORTION,
  NO_NEED_FORM_ITEM_WRAP_TYPE,
  ONE_COLUMNS_LENGTH,
} from './constants';
import { useAppContext } from '../../provider/BizAppProvider';

/**
 * - JSON 配置表单
 * @param list 必传，配置 form 表单的数组
 * @param isShowAll 非必传 是否展示全部的搜索项 默认 false 即只展示一列
 * @param children 非必传 紧跟在最后一个 from item 后面
 * @param proportion 非必传 一列展示多少 fromItem 默认 4 个
 * @param gutter 非必传 <Row /> 的 gutter。默认 16
 */
export const ConfigForm = (props: ConfigFormProps) => {
  const {
    list,
    gutter = DEFAULT_COL_GUTTER,
    isShowAll = true,
    proportion = DEFAULT_PROPORTION,
    gridRowSize = ONE_COLUMNS_LENGTH,
    children,
    className,
  } = props;

  const valueTypeMap = useValueTypeMap();

  const { valueTypeMap: customValueTypeMap } = useAppContext();

  /** 根据传入的 proportion 平分宽度为 col span 的默认宽度  */
  const defaultColSpan = gridRowSize / proportion;

  /**
   * 根据传入的 isShowAll 判断是展示所有还是只展示一行
   * 将未展示的 col span 设置为0，实现隐藏和展示的功能
   */
  const handleColSpan = (index: number, span: number) => {
    /** 展示全部的情况下,正常展示每一个 col */
    if (isShowAll) {
      return span;
    } else {
      /**
       * 由于 index 是从 0 开始计数的,所以 +1 进行计算
       */
      return proportion > index + 1 ? span : 0;
    }
  };

  // 渲染表单项内容
  const renderFormItemContent = (ele: FormItemConfigDTO) => {
    const { type, renderFormItem } = ele;
    if (type && customValueTypeMap?.[type]) {
      return customValueTypeMap[type]?.renderFormItem?.(ele) || null;
    }

    return (
      (type && valueTypeMap[type as FormItemConfigType]?.(ele)) ||
      renderFormItem?.() ||
      null
    );
  };

  // 渲染表单项
  const renderFormItemWrap = (ele: FormItemConfigDTO, index: number) => {
    const {
      key,
      colProps,
      formItemProps,
      needFormItemWrap = true,
      type = '',
    } = ele;
    const {
      offset = DEFAULT_COL_OFFSET,
      span = defaultColSpan,
      ...moreColProps
    } = colProps || {};
    const needWrap =
      !NO_NEED_FORM_ITEM_WRAP_TYPE.includes(type) && needFormItemWrap;

    return (
      <Col
        key={key || index}
        offset={offset}
        span={formItemProps?.hidden ? 0 : handleColSpan(index, Number(span))}
        {...moreColProps}
      >
        {needWrap ? (
          <Form.Item colon={false} {...formItemProps}>
            {renderFormItemContent(ele)}
          </Form.Item>
        ) : (
          renderFormItemContent(ele)
        )}
      </Col>
    );
  };

  // 根据传入showCondition内容判断表单项是否展示
  const handleJudgeShowFormItem = (
    getFieldValue: (name: NamePath) => StoreValue,
    updateConfig?: ItemUpdateConfig,
  ) => {
    const { showCondition = [], forceToString = false } = updateConfig || {};
    const conditionList = showCondition?.map((item) => {
      if ('fieldValue' in item) {
        const { fieldKey, fieldValue } = item;

        const currentFieldValue = getFieldValue(fieldKey);

        const conditionFoundVals = fieldValue.map((val) =>
          forceToString ? String(val) : val,
        );

        if (isArray(currentFieldValue)) {
          // 表单项值=多个值(checkbox) --> 成立条件[1,2] + 表单项值[1,2,3] = 证明[1,2,3]中的值包含在[1,2]中
          return currentFieldValue.some((value) =>
            conditionFoundVals.includes(value),
          );
        } else {
          // 表单项值=单个值
          return conditionFoundVals?.includes(currentFieldValue);
        }
      } else {
        const { isSameValue } = item;

        return isSameValue(getFieldValue);
      }
    });
    return conditionList?.every((condition) => !!condition) || false;
  };

  // 渲染显隐受控的表单项
  const renderUpdateFormItem = (ele: FormItemConfigDTO, index: number) => {
    const { key, itemUpdateConfig } = ele;
    const {
      shouldUpdateKey,
      showCondition = [],
      shouldUpdate,
    } = itemUpdateConfig || {};

    return (
      <Form.Item
        noStyle
        key={key || index}
        shouldUpdate={(prevValues, currentValues, info) => {
          // 传入shouldUpdateKey字段, 判断传入字段是否变化引起当前表单项更新
          if (shouldUpdateKey) {
            const itemChange =
              currentValues[shouldUpdateKey] !== prevValues[shouldUpdateKey];
            return itemChange;
          }

          // 传入shouldUpdate字段, 作用同antd Form.Item中shouldUpdate
          if (shouldUpdate) {
            if (typeof shouldUpdate === 'function') {
              return shouldUpdate(prevValues, currentValues, info);
            }
            return shouldUpdate;
          }

          // 传入showCondition字段, 遍历获取当前表单项依赖的表单字段是否变化
          const updateConditions = showCondition?.map((item) => {
            const { fieldKey } = item;
            return get(prevValues, fieldKey) !== get(currentValues, fieldKey);
          }) || [false];

          return updateConditions.some((condition) => !!condition);
        }}
      >
        {({ getFieldValue }) => {
          const showFormItem = handleJudgeShowFormItem(
            getFieldValue,
            itemUpdateConfig,
          );

          return showFormItem ? <>{renderFormItemWrap(ele, index)}</> : null;
        }}
      </Form.Item>
    );
  };

  return (
    <Row gutter={gutter} className={className}>
      {list.map((ele, index) => {
        const { itemUpdateConfig } = ele;
        const {
          shouldUpdateKey,
          showCondition = [],
          shouldUpdate,
        } = itemUpdateConfig || {};
        // 根据传入配置判断当前表单项是否需控制更新及显隐
        const needUpdate =
          showCondition.length > 0 || shouldUpdate || shouldUpdateKey;
        if (needUpdate) {
          return renderUpdateFormItem(ele, index);
        } else {
          return renderFormItemWrap(ele, index);
        }
      })}
      {children}
    </Row>
  );
};
