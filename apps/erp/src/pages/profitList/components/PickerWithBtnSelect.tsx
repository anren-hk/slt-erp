import {
  DatePicker,
  Flex,
  Form,
  Radio,
  type DatePickerProps,
  type RadioChangeEvent,
} from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState, type Dispatch } from 'react';

type PickerType = NonNullable<DatePickerProps['picker']>;
type PickerValueType = {
  pickerType: Omit<PickerType, 'time' | 'week' | 'quarter'>;
  value: number;
};

type PickerWithBtnSelectProps = {
  /**
   * 日期类型选择按照的item的name
   * @default 'queryCycle'
   */
  btnItemName?: string;
  /**
   * picker的item的name
   * @default 'queryMonth'
   */
  pickerItemName?: string;
  /** 默认为date和month */
  pickerValueList?: PickerValueType[];
  pickerFormat?: DatePickerProps['format'];
};

type PickerTypeSelectBtnGroupProps = {
  value?: number;
  pickerValueList: PickerValueType[];
  onChange?: (e: RadioChangeEvent) => void;
  setPickerType: Dispatch<React.SetStateAction<PickerType>>;
};

const getBtnName = (pickerType: PickerType) => {
  switch (pickerType) {
    case 'date':
      return '日';
    case 'month':
      return '月';
    case 'year':
      return '年';
    default:
      return '';
  }
};

const getPickerTypeFormat = (pickerType: PickerType) => {
  switch (pickerType) {
    case 'date':
      return defaultDateFormat.day;
    case 'month':
      return defaultDateFormat.month;
    case 'year':
      return defaultDateFormat.year;
    default:
      return defaultDateFormat.day;
  }
};

const PickerTypeSelectBtnGroup = (props: PickerTypeSelectBtnGroupProps) => {
  const { pickerValueList, value, onChange, setPickerType } = props;

  useEffect(() => {
    if (value) {
      const pickerType = pickerValueList.find(
        (item) => item.value === value,
      )?.pickerType;
      if (pickerType) {
        setPickerType(pickerType as PickerType);
      }
    }
  }, [value, pickerValueList, setPickerType]);

  return (
    <Radio.Group onChange={onChange} value={value}>
      {pickerValueList.map((item, index) => {
        const pickerType = item.pickerType as PickerType;
        return (
          <Radio.Button
            style={
              index === pickerValueList.length - 1
                ? {
                    borderStartEndRadius: 0,
                    borderEndEndRadius: 0,
                  }
                : {}
            }
            key={item.value}
            value={item.value}
            // onClick={() => setPickerType(pickerType)}
          >
            {getBtnName(pickerType)}
          </Radio.Button>
        );
      })}
    </Radio.Group>
  );
};

export const PickerWithBtnSelect = (props: PickerWithBtnSelectProps) => {
  const {
    pickerValueList = [
      { pickerType: 'month', value: 1 },
      { pickerType: 'date', value: 2 },
    ],
    btnItemName = 'queryCycle',
    pickerItemName = 'queryMonth',
    pickerFormat,
  } = props;

  const [pickerType, setPickerType] = useState<PickerType>(
    pickerValueList[0].pickerType as PickerType,
  );

  const defaultFormat = useMemo(() => {
    if (pickerFormat) {
      return pickerFormat;
    }
    return getPickerTypeFormat(pickerType);
  }, [pickerType, pickerFormat]);

  return (
    <Flex>
      <Form.Item name={btnItemName} initialValue={pickerValueList[0].value}>
        <PickerTypeSelectBtnGroup
          pickerValueList={pickerValueList}
          setPickerType={setPickerType}
        />
      </Form.Item>
      <Form.Item name={pickerItemName} className="flex-1">
        <DatePicker
          allowClear={false}
          picker={pickerType}
          minDate={dayjs('1990')}
          className="w-full rounded-bl-0 rounded-tl-0 border-l-0"
          format={defaultFormat}
        />
      </Form.Item>
    </Flex>
  );
};
