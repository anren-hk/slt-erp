import {
  Flex,
  Form,
  LocalSearchSelect,
  Input,
  Select,
  RangePicker,
} from '@slt/base-ui';
import { useStyles } from './queryForm.style';
import { dateTypeOptions, receiptStatus } from './constants';

import { BatchInputQuery } from '@slt/biz-ui';
import dayjs from 'dayjs';

import { QueryFormBtn } from '../components/queryFormBtn/QueryFormBtn';

import { useAfterSalesReturnContext } from '../context/PageContext';
import { useEffect, useState } from 'react';

export const QueryForm = () => {
  const { styles } = useStyles();
  const { form, handleQuery, handleReset, logisticsListData, userListData } =
    useAfterSalesReturnContext();

  const [logisticsList, setLogisticsList] = useState<
    { value: number; key: string }[]
  >([]);

  const [userList, setUserList] = useState([]);

  useEffect(() => {
    return setLogisticsList(
      logisticsListData?.map((item) => ({
        value: item.id,
        key: item.logisticsName,
      })),
    );
  }, [logisticsListData]);

  useEffect(() => {
    setUserList(
      userListData?.tableList?.map((item) => ({
        value: item.value,
        key: item.label,
      })),
    );
  }, [userListData]);

  return (
    <Flex className="h-full w-full overflow-hidden" vertical>
      <Flex className="h-full w-full overflow-auto p-xs">
        <Form
          layout="vertical"
          enableUnsavedWarning={false}
          name="original_order"
          form={form}
          labelWidth={80}
          className={styles.query_form}
        >
          <Form.Item label="日期类型" name="timeType" initialValue="createTime">
            <Select
              allowClear={false}
              showSearch={false}
              options={dateTypeOptions}
              placeholder="请选择"
            />
          </Form.Item>
          <Form.Item label="" name="timeValue" wrapperCol={{ span: 24 }}>
            <RangePicker
              allowEmpty={[true, true]}
              minDate={dayjs('1990')}
              showTime={{
                defaultValue: [
                  dayjs('00:00:00', 'HH:mm:ss'),
                  dayjs('23:59:59', 'HH:mm:ss'),
                ],
              }}
            />
          </Form.Item>
          <BatchInputQuery
            form={form}
            formItemProps={{
              label: '物流单号',
              name: 'returnLogisticsNoList',
            }}
          />
          <Form.Item label="物流公司" name="returnLogisticsIdList">
            <LocalSearchSelect
              mode="multiple"
              maxTagCount={1}
              options={logisticsList}
              placeholder="请选择"
            />
          </Form.Item>

          <Form.Item label="备注" name="remark">
            <Input />
          </Form.Item>

          <Form.Item label="收货状态" name="receiptStatusList">
            <Select
              allowClear
              showSearch={false}
              options={receiptStatus}
              placeholder="请选择"
            />
          </Form.Item>
          <Form.Item
            label="登记人"
            name="registrationUserIdList"
            className="pb-xs"
          >
            <LocalSearchSelect
              mode="multiple"
              options={userList}
              maxTagCount={1}
              placeholder="请选择"
            />
          </Form.Item>
        </Form>
      </Flex>

      <QueryFormBtn onQuery={() => handleQuery()} onReset={handleReset} />
    </Flex>
  );
};
