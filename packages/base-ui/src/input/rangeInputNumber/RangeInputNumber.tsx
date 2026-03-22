import { Form, InputNumber, Space } from 'antd';
import type { FocusEvent, KeyboardEvent } from 'react';
import { forwardRef, useCallback, useRef } from 'react';
import type { RangeInputNumberProps } from './RangeInputNumber.type';

const defaultInputWidth = '100%';

type TargetValueType = number | null;

const defaultMAX = 999999999.99;

export const RangeInputNumber = forwardRef(
  (props: RangeInputNumberProps, ref) => {
    const {
      max = defaultMAX,
      min,
      value = {},
      onChange,
      startInputProps,
      endInputProps,
      spaceProps,
      fieldNames,
      inputStyle,
      onPressEnter,
      disabled,
      precision,
    } = props;
    const { start = 'start', end = 'end' } = fieldNames || {};

    // 标识当前输入框是否处于焦点状态
    const isBlur = useRef<boolean>(false);
    const minInputRef = useRef<HTMLInputElement>(null);
    const maxInputRef = useRef<HTMLInputElement>(null);

    const form = Form.useFormInstance();

    const triggerChange = useCallback(
      (changedValue: Record<string, number | null | undefined>) => {
        onChange?.({ ...value, ...changedValue });
        form.setFieldsValue({ ...value, ...changedValue });
      },
      [form, onChange, value],
    );

    const swapMinMax = useCallback(
      (
        minValue: number | null | undefined,
        maxValue: number | null | undefined,
      ) => {
        if (
          typeof minValue === 'number' &&
          typeof maxValue === 'number' &&
          minValue > maxValue
        ) {
          triggerChange({
            [start]: maxValue ?? undefined,
            [end]: minValue ?? undefined,
          });
        }
      },
      [end, start, triggerChange],
    );

    /**
     * 使用isBlur的原因如下：
     * 1、主要解决输入框输入的数字超过精度以后，四舍五入中的五入后不会交换大小，比如：精度为0，最小值：7.8 最大值：7 =>8 7
     * 2、通过是否失焦来重新判断值的大小，从而交换。
     */
    const onNumberChange = (target: TargetValueType, key: string) => {
      triggerChange({ [key]: target ?? undefined });
      if (isBlur.current) {
        const minValue = key === start ? target : value[start];
        const maxValue = key === end ? target : value[end];
        swapMinMax(minValue, maxValue);
      }
    };

    const inputBlur = useCallback(
      (key: string, e?: FocusEvent<HTMLInputElement>) => {
        const minValue = value[start];
        const maxValue = value[end];

        switch (key) {
          case start: {
            !!e && startInputProps?.onBlur?.(e);
            break;
          }
          case end: {
            !!e && endInputProps?.onBlur?.(e);
            break;
          }
        }

        /** 当最小值、最大值都有值的情况下，最小值大于最小值，两者替换 */
        swapMinMax(minValue, maxValue);
      },
      [value, start, end, swapMinMax, startInputProps, endInputProps],
    );

    const onKeyDown = useCallback(
      (e: KeyboardEvent<HTMLInputElement>, key: string) => {
        if (e.key === 'Enter' && !!onPressEnter) {
          e.stopPropagation();
          inputBlur(key);
          onPressEnter();
        }
      },
      [inputBlur, onPressEnter],
    );

    return (
      <Space {...spaceProps} ref={ref}>
        <InputNumber
          ref={minInputRef}
          value={value[start]}
          onChange={(value) => onNumberChange(value as TargetValueType, start)}
          style={{ width: defaultInputWidth, ...inputStyle }}
          controls={false}
          max={max}
          min={min}
          placeholder="最小值"
          disabled={disabled}
          precision={precision}
          {...startInputProps}
          onFocus={() => (isBlur.current = false)} // 设置焦点标识
          onBlur={(e) => {
            inputBlur(start, e);
            isBlur.current = true;
          }}
          onKeyDown={(e) => {
            onKeyDown(e, start);
            startInputProps?.onKeyDown?.(e);
          }}
        />
        <span>~</span>
        <InputNumber
          ref={maxInputRef}
          value={value[end]}
          onChange={(value) => onNumberChange(value as TargetValueType, end)}
          style={{ width: defaultInputWidth, ...inputStyle }}
          controls={false}
          max={max}
          min={min}
          placeholder="最大值"
          precision={precision}
          {...endInputProps}
          onFocus={() => (isBlur.current = false)} // 设置焦点标识
          onBlur={(e) => {
            inputBlur(end, e);
            isBlur.current = true;
          }}
          onKeyDown={(e) => {
            onKeyDown(e, end);
            endInputProps?.onKeyDown?.(e);
          }}
          disabled={disabled}
        />
      </Space>
    );
  },
);
