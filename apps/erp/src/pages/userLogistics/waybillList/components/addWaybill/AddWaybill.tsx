import { useMemo } from 'react';
import {
  Checkbox,
  Col,
  Flex,
  Form,
  LocalSearchSelect,
  MinusCircleOutlined,
  Modal,
  Partition,
  PlusOutlined,
  Row,
  Select,
  SysTooltip,
  Tabs,
  Typography,
} from '@slt/base-ui';
import { useAddWaybill } from './useAddWaybill';
import type { AddWaybillProps } from '../../../types';
import {
  configListName,
  NetSiteConfig,
  netSiteConfigOptions,
} from '../../../constants';
import { NetSiteSelect } from '../netSiteSelect/NetSiteSelect';

export const AddWaybill = (props: AddWaybillProps) => {
  const {
    authId,
    id,
    waybillChannelCode,
    userLogisticsId,
    visible,
    title,
    form,
    netSiteType,
    waybillChannelList,
    productTypeList,
    configListValue,
    warehouseList,
    shopList,
    authShopList,
    baseProductTypeIdRequired,
    standardTemplateList,
    userDefinedTemplateList,
    senderSourceOptions,
    showModal,
    handleOk,
    handleCancel,
    onTabChange,
    onWaybillChannelChange,
    onAuthShopSelectChange,
    reloadStandardTemplateList,
    reloadUserDefinedTemplateList,
    handleLink,
  } = useAddWaybill(props);

  const senderSourceTooltip = useMemo(() => {
    return (
      <>
        <div>
          电子面单取号时使用的寄件人、手机号和物流面单上打印的寄件人、手机号、寄件地址数据来源选择
        </div>
        <div>取值说明：</div>
        <div>
          1、取值优先级:分销{'>'}店铺{'>'}仓库
        </div>
        <div>
          2、当寄件人来源选择为分销商时，取【资料-客户管理】中分销商的默认寄件信息，若分销商寄件人未设置，取店铺寄件人信息，若店铺也未维护，取仓库寄件人
        </div>
        <div>
          3、当选择的寄件人来源设置为空时，取【资料-仓库管理】寄件信息兜底补充，如仓库寄件信息未设置，取号报错
        </div>
      </>
    );
  }, []);

  return (
    <>
      <Typography.Link onClick={showModal} authId={authId}>
        {id ? '编辑' : '新增电子面单'}
      </Typography.Link>
      <Modal
        type="edit"
        size="l"
        title={title}
        open={visible}
        destroyOnClose
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="deliverInfo" form={form} labelWidth={100}>
          <Flex vertical gap={12}>
            <Partition title="渠道配置">
              <Row>
                <Col span={11}>
                  <Form.Item
                    label="面单渠道"
                    name="channelNo"
                    rules={[{ required: true, message: '请选择面单渠道' }]}
                  >
                    <Select
                      placeholder="请选择面单渠道"
                      options={waybillChannelList}
                      onChange={onWaybillChannelChange}
                      fieldNames={{
                        label: 'waybillChannelName',
                        value: 'waybillChannelCode',
                      }}
                      allowClear
                      showSearch
                      filterOption={(input, option) =>
                        (option?.waybillChannelName ?? '')
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                    />
                  </Form.Item>
                </Col>
                <Col span={11}>
                  <Form.Item
                    label="产品类型"
                    name="baseProductTypeId"
                    rules={[
                      {
                        required: baseProductTypeIdRequired,
                        message: '请选择产品类型',
                      },
                    ]}
                  >
                    <Select
                      placeholder="请选择产品类型"
                      options={productTypeList}
                      fieldNames={{ label: 'productName', value: 'id' }}
                      allowClear
                      showSearch
                      filterOption={(input, option) =>
                        (option?.productName ?? '')
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Partition>
            <Partition title="网点配置">
              <Tabs
                activeKey={netSiteType}
                items={netSiteConfigOptions}
                onChange={onTabChange}
              />
              <Form.List name={configListName} initialValue={[{}]}>
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((item, index) => {
                      const { name, ...restField } = item;
                      const { authorizationShop } =
                        configListValue?.[name] || {};
                      const authorizationShopId = authorizationShop?.value;
                      return (
                        <div key={name}>
                          <Row>
                            <Col span={11}>
                              {netSiteType === NetSiteConfig.ByWarehouse ? (
                                <Form.Item
                                  {...restField}
                                  label="仓库"
                                  name={[name, 'warehouseList']}
                                  rules={[
                                    {
                                      required: true,
                                      message: '请选择仓库',
                                    },
                                  ]}
                                >
                                  <Select
                                    placeholder="请选择仓库"
                                    labelInValue
                                    allowClear
                                    showSearch
                                    mode="multiple"
                                    fieldNames={{
                                      label: 'warehouseName',
                                      value: 'id',
                                    }}
                                    options={warehouseList}
                                    filterOption={(input, option) => {
                                      return (option?.warehouseName ?? '')
                                        .toLowerCase()
                                        .includes(input.toLowerCase());
                                    }}
                                  />
                                </Form.Item>
                              ) : (
                                <Form.Item
                                  {...restField}
                                  label="店铺"
                                  name={[name, 'shopList']}
                                  rules={[
                                    {
                                      required: true,
                                      message: '请选择店铺',
                                    },
                                  ]}
                                >
                                  <Select
                                    placeholder="请选择店铺"
                                    labelInValue
                                    allowClear
                                    showSearch
                                    mode="multiple"
                                    fieldNames={{
                                      label: 'shopName',
                                      value: 'id',
                                    }}
                                    options={shopList}
                                    filterOption={(input, option) => {
                                      return (option?.shopName ?? '')
                                        .toLowerCase()
                                        .includes(input.toLowerCase());
                                    }}
                                  />
                                </Form.Item>
                              )}
                            </Col>
                            <Col span={11}>
                              <Form.Item
                                {...restField}
                                label="关联店铺授权"
                                name={[name, 'authorizationShop']}
                                rules={[
                                  {
                                    required: true,
                                    message: '请选择关联店铺授权',
                                  },
                                ]}
                              >
                                <Select
                                  placeholder="请选择关联店铺授权"
                                  allowClear
                                  showSearch
                                  labelInValue
                                  fieldNames={{
                                    label: 'shopName',
                                    value: 'id',
                                  }}
                                  options={authShopList}
                                  filterOption={(input, option) => {
                                    return (option?.shopName ?? '')
                                      .toLowerCase()
                                      .includes(input.toLowerCase());
                                  }}
                                  onChange={(value) =>
                                    onAuthShopSelectChange(name, value)
                                  }
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                          <Row>
                            <Col span={22}>
                              <Form.Item
                                {...restField}
                                label="选择网点"
                                name={[name, 'netSite']}
                                rules={[
                                  { required: true, message: '请选择网点' },
                                ]}
                              >
                                <NetSiteSelect
                                  userLogisticsId={userLogisticsId}
                                  channelNo={waybillChannelCode}
                                  shopId={authorizationShopId}
                                />
                              </Form.Item>
                            </Col>
                            {index !== 0 ? (
                              <MinusCircleOutlined
                                title="移除"
                                className="relative left-sm top-[-12px] text-xl text-red"
                                onClick={() => remove(name)}
                              />
                            ) : null}
                          </Row>
                        </div>
                      );
                    })}
                    <Row>
                      <Col span={22}>
                        <Form.Item label=" ">
                          <div
                            onClick={() => add()}
                            className="h-[32px] cursor-pointer rounded-[6px] border border-dashed text-center leading-[31px] hover:border-primary hover:text-primary"
                          >
                            <PlusOutlined /> 添加
                          </div>
                        </Form.Item>
                      </Col>
                    </Row>
                  </>
                )}
              </Form.List>
            </Partition>
            <Partition title="打印模板配置">
              <Row>
                <Col span={11}>
                  <Form.Item
                    label="标准模板"
                    name="standardTemplateInfo"
                    rules={[{ required: true, message: '请选择标准模板' }]}
                  >
                    <LocalSearchSelect
                      labelInValue
                      allowClear
                      placeholder="请选择标准模板"
                      fieldNames={{
                        label: 'key',
                        value: 'value',
                      }}
                      options={standardTemplateList}
                      onDropdownVisibleChange={(open) => {
                        open && reloadStandardTemplateList();
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={11}>
                  <Form.Item
                    label="自定义区域模板"
                    name="userDefinedTemplateInfo"
                    rules={[
                      { required: true, message: '请选择自定义区域模板' },
                    ]}
                  >
                    <LocalSearchSelect
                      labelInValue
                      allowClear
                      placeholder="请选择自定义区域模板"
                      fieldNames={{
                        label: 'key',
                        value: 'value',
                      }}
                      options={userDefinedTemplateList}
                      onDropdownVisibleChange={(open) => {
                        open && reloadUserDefinedTemplateList();
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={11}>
                  <Form.Item
                    label="寄件人来源"
                    name="senderSource"
                    rules={[{ required: true, message: '请选择寄件人来源' }]}
                    initialValue={2}
                    tooltip={senderSourceTooltip}
                  >
                    <Select
                      allowClear
                      placeholder="请选择寄件人来源"
                      options={senderSourceOptions}
                      optionRender={(props: any) => {
                        const { label, data } = props;
                        return (
                          <Flex justify="space-between">
                            {label}
                            <Typography.Link
                              onClick={() => handleLink(data.url)}
                            >
                              编辑
                            </Typography.Link>
                          </Flex>
                        );
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={11}>
                  <Form.Item
                    label=" "
                    name="isDesensitizingPrinting"
                    valuePropName="checked"
                    initialValue
                  >
                    <Checkbox>
                      脱敏打印
                      <SysTooltip
                        title={
                          <>
                            <div>物流面单上的寄件人信息脱敏打印</div>
                            <div>
                              格式：张* 158****8888
                              四川省成都市武侯区桂溪街道*号
                            </div>
                          </>
                        }
                      />
                    </Checkbox>
                  </Form.Item>
                </Col>
              </Row>
            </Partition>
          </Flex>
        </Form>
      </Modal>
    </>
  );
};
