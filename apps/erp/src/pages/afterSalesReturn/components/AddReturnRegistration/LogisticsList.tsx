import { useMutation } from '@slt/net-query';
import { omsAfterSaleReturnRegistrationLogisticsAdd } from '@slt/services';
import { useCallback, useState } from 'react';

import { useAfterSalesReturnContext } from '../../context/PageContext';
import {
  Button,
  Flex,
  Input,
  msgError,
  msgSuccess,
  msgWarn,
  PlusOutlined,
  Popover,
  Radio,
  Tooltip,
  Typography,
  Form,
  Condition,
  Empty,
  InfoCircleOutlined,
} from '@slt/base-ui';
import type { LogisticsListProps } from './type';

export const LogisticsList = ({
  tabItems,
  activeKey,
  onChange,
  getLogisticsList,
}: LogisticsListProps) => {
  const [searchVal, setSearchVal] = useState('');
  const [addLogisticsForm] = Form.useForm<any>();
  const [popoverOpen, setPopoverOpen] = useState(false);

  const { mutate: omsAfterSaleReturnRegistrationLogisticsAddMutate } =
    useMutation(omsAfterSaleReturnRegistrationLogisticsAdd);

  const { logisticsListFormReload } = useAfterSalesReturnContext();

  const addLogistics = useCallback(
    (values: { logisticsName: any }) => {
      const { logisticsName } = values;
      if (!values.logisticsName) {
        msgWarn('请输入快递名称');
        return;
      }

      omsAfterSaleReturnRegistrationLogisticsAddMutate({ logisticsName }).then(
        ({ success, message }) => {
          if (success) {
            msgSuccess('添加成功');
            setPopoverOpen(false);
            getLogisticsList(searchVal);
            logisticsListFormReload();
          } else {
            msgError(message || '添加失败');
          }
        },
      );
    },
    [
      getLogisticsList,
      logisticsListFormReload,
      omsAfterSaleReturnRegistrationLogisticsAddMutate,
      searchVal,
    ],
  );

  const addLogisticsContent = (
    <Form
      enableUnsavedWarning={false}
      autoFocusField
      colon={false}
      form={addLogisticsForm}
      onFinish={addLogistics}
    >
      <Flex gap={5} align="center">
        <Form.Item className="m-0" label="" name="logisticsName">
          <Input className="w-[120px]" placeholder="请输入快递名称" />
        </Form.Item>
        <Button
          type="primary"
          size="small"
          onClick={() => addLogisticsForm.submit()}
        >
          确定
        </Button>
        <Button
          size="small"
          onClick={() => {
            setPopoverOpen(false);
          }}
        >
          取消
        </Button>
      </Flex>
    </Form>
  );
  return (
    <Flex
      vertical
      className="h-[392px] bg-[#FAFAFA] px-[12px] py-[8px]"
      justify="space-between"
    >
      <Flex gap={15}>
        <Input
          allowClear
          placeholder="搜索物流公司"
          className="w-[183px]"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          onPressEnter={() => {}}
        />
        <Button
          type="primary"
          onClick={() => {
            getLogisticsList(searchVal);
          }}
        >
          {' '}
          查询
        </Button>
      </Flex>
      <div className="mt-[10px] h-[325px] overflow-y-auto">
        <Radio.Group
          value={activeKey}
          onChange={(e) => onChange(e.target.value)}
          className="flex flex-col"
        >
          {tabItems.map((item) => (
            <Radio
              key={item.key}
              value={item.key}
              className="flex cursor-pointer items-center px-[16px] py-[8px]"
            >
              <Tooltip title={item.label}>
                <div className="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap text-[14px]">
                  {item.label}
                </div>
              </Tooltip>
            </Radio>
          ))}
        </Radio.Group>
        <Condition visible={!tabItems.length}>
          <Flex justify="center" align="center" className="w-full">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          </Flex>
        </Condition>
      </div>

      <Flex className="w-full pt-[5px]" justify="end">
        <Popover
          open={popoverOpen}
          trigger="click"
          placement="top"
          content={addLogisticsContent}
          onOpenChange={() => {
            setPopoverOpen(!popoverOpen);
          }}
        >
          <Button>
            {/* &nbsp; */}
            <PlusOutlined />
            新增物流&nbsp;
            <Tooltip
              title="当前页面新增的物流公司只能用于退件登记和售后退货物流公司选择，其它页面不适用"
              overlayClassName="whitespace-pre-line !max-w-[340px]"
            >
              <InfoCircleOutlined />
            </Tooltip>
          </Button>
        </Popover>
      </Flex>
    </Flex>
  );
};
