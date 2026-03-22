import {
  DatePicker,
  Flex,
  Form,
  Select,
  type DatePickerProps,
} from '@slt/base-ui';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useMemo, useState, type Dispatch } from 'react';

type PickerType = NonNullable<DatePickerProps['picker']>;
type PickerValueType = {
  pickerType: Omit<PickerType, 'time' | 'week' | 'date'>;
  value: number;
};

type PickerWithTypeSelectProps = {
  /** 默认为date和month */
  pickerValueList?: PickerValueType[];
  pickerFormat?: DatePickerProps['format'];
};

type TypeSelectProps = {
  value?: number;
  pickerValueList: PickerValueType[];
  onChange?: (e: number) => void;
  setPickerType: Dispatch<React.SetStateAction<PickerType>>;
};

type TimeSelectProps = {
  pickerType: PickerType;
  value?: Dayjs;
  onChange?: (value?: Dayjs) => void;
};

const getSelectName = (pickerType: PickerType) => {
  switch (pickerType) {
    case 'month':
      return '按月';
    case 'quarter':
      return '按季';
    case 'year':
      return '按年';
    default:
      return '';
  }
};

const TypeSelect = (props: TypeSelectProps) => {
  const { pickerValueList, value, onChange, setPickerType } = props;

  const options = useMemo(() => {
    return pickerValueList.map((item) => ({
      label: getSelectName(item.pickerType as PickerType),
      value: item.value,
    }));
  }, [pickerValueList]);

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

  return <Select options={options} onChange={onChange} value={value} />;
};

const TimeSelect = (props: TimeSelectProps) => {
  const { pickerType, value, onChange } = props;

  const onTimeChange = (date: Dayjs | null) => {
    if (!date) {
      onChange?.(undefined);
      return;
    }

    onChange?.(date);
  };

  return (
    <DatePicker
      value={value}
      allowClear
      picker={pickerType}
      minDate={dayjs('1990')}
      className="w-full rounded-bl-0 rounded-tl-0 border-l-0"
      onChange={onTimeChange}
    />
  );
};

export const PickerWithTypeSelect = (props: PickerWithTypeSelectProps) => {
  const {
    pickerValueList = [
      { pickerType: 'year', value: 1 },
      { pickerType: 'quarter', value: 2 },
      { pickerType: 'month', value: 3 },
    ],
  } = props;

  const [pickerType, setPickerType] = useState<PickerType>(
    pickerValueList[0].pickerType as PickerType,
  );

  return (
    <Flex className="w-full">
      <Form.Item
        name="assessType"
        initialValue={pickerValueList[0].value}
        className="w-[130px]"
      >
        <TypeSelect
          pickerValueList={pickerValueList}
          setPickerType={setPickerType}
        />
      </Form.Item>
      <Form.Item
        name="timeRange"
        className="flex-1"
        rules={[{ required: true, message: '请选择考核时间' }]}
      >
        <TimeSelect pickerType={pickerType} />
      </Form.Item>
    </Flex>
  );
};
