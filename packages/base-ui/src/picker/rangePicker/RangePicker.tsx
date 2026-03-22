import { DatePicker, Form, TimePicker, Button } from 'antd';
import { msgWarn } from '../../message/Message';
import type { Dayjs } from 'dayjs';
import {
  forwardRef,
  useCallback,
  useEffect,
  useState,
  useRef,
  useImperativeHandle,
  type RefObject,
} from 'react';
import { defaultDateFormat } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import { ClockCircleOutlined } from '@ant-design/icons';
import type { RangePickerProps } from './RangePicker.type';
import { getDateTimeRanges, timeSpecTypes } from '../../form/configForm/utils';

interface CustomInputProps {
  value?: string;
  [key: string]: unknown;
}

const CustomInput = forwardRef<HTMLInputElement, CustomInputProps>(
  (props, ref) => {
    const { value, ...restProps } = props as CustomInputProps;
    return <input value={value} title={value} ref={ref} {...restProps} />;
  },
);

const useStyles = createStyles(({ css, token }) => ({
  popup: css`
    .ant-picker-footer {
      display: none !important;
    }
  `,
  footer: css`
    padding: 10px 16px;
    border-top: 1px solid ${token.colorSplit};
    display: flex;
    justify-content: space-between;
    align-items: center;
  `,
  leftPart: css`
    display: flex;
    align-items: center;
    gap: 8px;
  `,
  dateLabel: css`
    font-size: 14px;
    color: ${token.colorText};
    min-width: 90px;
    text-align: center;
  `,
  placeholderLabel: css`
    font-size: 14px;
    color: ${token.colorTextPlaceholder};
    min-width: 90px;
    text-align: center;
  `,
  separator: css`
    color: ${token.colorTextSecondary};
  `,
}));

/**
 * 带有预设范围选择选项的日期范围选择器
 * @attention 如果不需要预设范围选择，可将presets设置undefined或者null
 */
export const RangePicker = forwardRef<any, RangePickerProps>((props, ref) => {
  const {
    fieldNames,
    format: propFormat,
    startFormat,
    endFormat,
    value,
    onChange,
    components,
    showTime,
    onOpenChange,
    onCalendarChange,
    open: propOpen,
    dateVariableConfig,
    picker,
    ...otherProps
  } = props;

  const getDefaultFormat = () => {
    if (propFormat) {
      return propFormat;
    }
    if (showTime) {
      return defaultDateFormat.time;
    }
    if (picker === 'month') {
      return 'YYYY-MM';
    }
    if (picker === 'year') {
      return 'YYYY';
    }
    if (picker === 'week') {
      return 'gggg-wo';
    }
    if (picker === 'quarter') {
      return 'YYYY-[Q]Q';
    }
    return defaultDateFormat.day;
  };

  const format = getDefaultFormat();
  const { styles } = useStyles();
  const form = Form.useFormInstance();
  const internalRef = useRef<any>(null);
  const isDateSelectionRef = useRef(false);
  const isConfirmingRef = useRef(false);

  useImperativeHandle(ref, () => internalRef.current);

  const { start = 'start', end = 'end' } = fieldNames || {};

  const [internalDates, setInternalDates] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);

  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = propOpen !== undefined ? propOpen : internalOpen;

  useEffect(() => {
    setInternalDates(value as [Dayjs | null, Dayjs | null] | null);
  }, [value]);

  const triggerChange = useCallback(
    (dates: [Dayjs | null, Dayjs | null] | null) => {
      let dateStrings: [string, string] = ['', ''];

      if (Array.isArray(dates)) {
        const [startValue, endValue] = dates;
        const startStr =
          startValue?.format(startFormat ? startFormat : format) || '';
        const endStr = endValue?.format(endFormat ? endFormat : format) || '';
        dateStrings = [startStr, endStr];

        const newDates = {
          [start]: startStr || undefined,
          [end]: endStr || undefined,
        };
        form?.setFieldsValue(newDates);
      } else {
        form?.setFieldsValue({
          [start]: undefined,
          [end]: undefined,
        });
      }

      onChange?.(dates, dateStrings);
    },
    [onChange, form, start, startFormat, format, end, endFormat],
  );

  const mergeDateWithTime = (
    newDate: Dayjs | null,
    oldDate: Dayjs | null,
    isEnd = false,
  ): Dayjs | null => {
    if (!newDate) {
      return null;
    }
    if (!oldDate) {
      return isEnd ? newDate.endOf('day') : newDate.startOf('day');
    }
    return newDate
      .hour(oldDate.hour())
      .minute(oldDate.minute())
      .second(oldDate.second())
      .millisecond(oldDate.millisecond());
  };

  const isTimeInvalid = (date1: Dayjs | null, date2: Dayjs | null) => {
    if (!date1 || !date2) {
      return false;
    }
    return date1.format('HH:mm:ss') > date2.format('HH:mm:ss');
  };

  const handleCalendarChange = (
    dates: [Dayjs | null, Dayjs | null] | null,
    dateStrings: [string, string],
    info: { range?: 'start' | 'end' },
  ) => {
    if (showTime && Array.isArray(dates)) {
      const newStart = mergeDateWithTime(dates[0], internalDates?.[0] || null);
      const newEnd = mergeDateWithTime(
        dates[1],
        internalDates?.[1] || null,
        true,
      );
      if (isTimeInvalid(newStart, newEnd)) {
        msgWarn('结束时间不能小于开始时间，请重新选择');
      }

      const newDates = [newStart, newEnd] as [Dayjs | null, Dayjs | null];
      setInternalDates(newDates);
      onCalendarChange?.(newDates as any, dateStrings, info);
    } else {
      const newDates = dates;

      setInternalDates(newDates);
      onCalendarChange?.(newDates as any, dateStrings, info);
    }
  };

  const handleChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (showTime && dates) {
      if (Array.isArray(dates)) {
        const newStart = mergeDateWithTime(
          dates[0],
          internalDates?.[0] || null,
        );
        const newEnd = mergeDateWithTime(
          dates[1],
          internalDates?.[1] || null,
          true,
        );
        if (isTimeInvalid(newStart, newEnd)) {
          msgWarn('结束时间不能小于开始时间，请重新选择');
        }

        setInternalDates([newStart, newEnd]);
      } else {
        setInternalDates(null);
      }

      isDateSelectionRef.current = true;
    } else {
      const newDates = dates;

      triggerChange(newDates);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (showTime) {
      if (newOpen) {
        if (propOpen === undefined) {
          setInternalOpen(true);
        }

        onOpenChange?.(true);
      } else {
        if (isDateSelectionRef.current) {
          isDateSelectionRef.current = false;
        } else {
          /** 如果不是点击确定/清除等按钮关闭的（如点击外部、Esc），则重置内部日期为实际值 */
          if (!isConfirmingRef.current) {
            setInternalDates(value as [Dayjs | null, Dayjs | null] | null);
          }

          isConfirmingRef.current = false;

          if (propOpen === undefined) {
            setInternalOpen(false);
          }

          onOpenChange?.(false);
        }
      }
    } else {
      if (propOpen === undefined) {
        setInternalOpen(newOpen);
      }

      onOpenChange?.(newOpen);
    }

    /**今天、昨天、本周...，是否需要存储为日期变量标识 */
    if (dateVariableConfig?.formItemName && newOpen) {
      form?.setFieldValue(dateVariableConfig?.formItemName, undefined);
    }
  };

  const handleClear = () => {
    isConfirmingRef.current = false;
    setInternalDates(null);
    triggerChange(null);
  };

  const handleConfirm = () => {
    isConfirmingRef.current = true;

    // 自动交换开始时间和结束时间
    if (
      showTime &&
      internalDates &&
      internalDates[0] &&
      internalDates[1] &&
      internalDates[0].isAfter(internalDates[1])
    ) {
      const swappedDates = [internalDates[1], internalDates[0]] as [
        Dayjs,
        Dayjs,
      ];
      setInternalDates(swappedDates);
      triggerChange(swappedDates);
    } else {
      triggerChange(internalDates);
    }

    if (propOpen === undefined) {
      setInternalOpen(false);
    }

    onOpenChange?.(false);
    internalRef?.current?.blur();
  };

  const handlePresetClick = (presetValue: [Dayjs, Dayjs]) => {
    isConfirmingRef.current = true;
    const newDates = [presetValue[0], presetValue[1]] as [Dayjs, Dayjs];
    setInternalDates(newDates);
    triggerChange(newDates);
    if (propOpen === undefined) {
      setInternalOpen(false);
    }

    onOpenChange?.(false);
    internalRef?.current?.blur();
  };

  const handleClick = (item: { label: string; value: [Dayjs, Dayjs] }) => {
    if (item.value) {
      handlePresetClick(item.value);
    }
    /**今天、昨天、本周...，是否需要存储为日期变量标识 */
    if (dateVariableConfig?.formItemName && item.label) {
      const value = timeSpecTypes[item.label as keyof typeof timeSpecTypes];
      value && form?.setFieldValue(dateVariableConfig?.formItemName, value);
    }
  };

  const renderFooter = () => {
    if (!showTime) {
      return null;
    }

    return (
      <div className={styles.footer} onMouseDown={(e) => e.preventDefault()}>
        <div className={styles.leftPart}>
          <span
            className={
              internalDates?.[0] ? styles.dateLabel : styles.placeholderLabel
            }
          >
            {internalDates?.[0]?.format('YYYY-MM-DD') || '开始日期'}
          </span>
          <TimePicker
            value={internalDates?.[0]}
            onChange={(time: Dayjs | null) => {
              if (!time) {
                return;
              }

              const baseDate = internalDates?.[0] || time;
              const newStart = baseDate
                .clone()
                .hour(time.hour())
                .minute(time.minute())
                .second(time.second());
              const endVal = internalDates?.[1] || null;
              if (isTimeInvalid(newStart, endVal)) {
                msgWarn('开始时间不能大于结束时间，请重新选择');
              }

              const newDates = [newStart, endVal] as [
                Dayjs | null,
                Dayjs | null,
              ];
              setInternalDates(newDates);
            }}
            placeholder="请选择时间"
            allowClear={false}
            suffixIcon={<ClockCircleOutlined />}
            status={!internalDates?.[0] ? 'warning' : undefined}
            needConfirm={false}
          />
          <span className={styles.separator}>-</span>
          <span
            className={
              internalDates?.[1] ? styles.dateLabel : styles.placeholderLabel
            }
          >
            {internalDates?.[1]?.format('YYYY-MM-DD') || '结束日期'}
          </span>
          <TimePicker
            value={internalDates?.[1]}
            onChange={(time: Dayjs) => {
              if (!time) {
                return;
              }

              const baseDate = internalDates?.[1] || time;
              const newEnd = baseDate
                .clone()
                .hour(time.hour())
                .minute(time.minute())
                .second(time.second());
              const startVal = internalDates?.[0] || null;
              if (isTimeInvalid(startVal, newEnd)) {
                msgWarn('结束时间不能小于开始时间，请重新选择');
                // return;
              }

              const newDates = [startVal, newEnd] as [
                Dayjs | null,
                Dayjs | null,
              ];
              setInternalDates(newDates);
            }}
            placeholder="请选择时间"
            allowClear={false}
            suffixIcon={<ClockCircleOutlined />}
            status={!internalDates?.[1] ? 'warning' : undefined}
            needConfirm={false}
          />
        </div>
        <div>
          <Button
            type="text"
            onClick={handleClear}
            size="small"
            style={{ marginRight: 8 }}
          >
            清空
          </Button>
          <Button
            type="primary"
            onClick={handleConfirm}
            size="small"
            disabled={!internalDates?.[0] || !internalDates?.[1]}
          >
            确定
          </Button>
        </div>
      </div>
    );
  };

  return (
    <DatePicker.RangePicker
      ref={internalRef}
      format={format}
      picker={picker}
      {...otherProps}
      presets={
        !picker || picker === 'date'
          ? (otherProps?.presets || getDateTimeRanges())?.map((el) => {
              return {
                label: (
                  <div
                    onClick={() => {
                      handleClick(el);
                    }}
                  >
                    {el.label}
                  </div>
                ),
                value: el.value,
              };
            })
          : undefined
      }
      showTime={showTime ? false : undefined}
      open={showTime ? isOpen : undefined}
      value={showTime ? internalDates : value}
      onChange={handleChange}
      onCalendarChange={handleCalendarChange}
      onOpenChange={handleOpenChange}
      popupClassName={showTime ? styles.popup : undefined}
      panelRender={
        showTime
          ? (panelNode) => (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {panelNode}
                {renderFooter()}
              </div>
            )
          : undefined
      }
      components={{
        input: showTime ? CustomInput : undefined,
        ...components,
      }}
    />
  );
});

RangePicker.displayName = 'RangePicker';
