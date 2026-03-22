import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { FormInstance } from '@slt/base-ui';
import {
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Partition,
  Row,
  Select,
  Switch,
} from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { AddressCascader } from '@slt/biz-ui';
import { PlatformTypeEnum } from '@slt/utils';
import { useCallback } from 'react';
import { AccountSelect } from '../../appConfigForm/formComponents/AccountSelect';
import { LogisticsCompanySelect } from '../../appConfigForm/formComponents/LogisticsCompanySelect';
import { WarehouseSelect } from '../../appConfigForm/formComponents/WarehouseSelect';
import { useStyles } from '../addShopModal.styles';
import {
  AutoDeliverType,
  autoDeliverTypeOptions,
  BasicShopType,
  platformTypeValueWx,
} from '../constants';

type Props = {
  /**当前平台类型value */
  currentPlatformTypeValue?: number;
  basicShopType: BasicShopType;
  form: FormInstance;
  /**自动预发货 */
  autoDeliver: boolean;
  /**自动预发货节点 */
  deliverPoint: AutoDeliverType;
  supplyOrderDownloadStatus: boolean;
  deliveryBeforePayStatus: boolean;
  /**是否是线下店铺 */
  isOfflineShop?: boolean;
};

export const ShopInfo = (props: Props) => {
  const {
    currentPlatformTypeValue,
    basicShopType,
    form,
    autoDeliver,
    deliverPoint,
    supplyOrderDownloadStatus,
    deliveryBeforePayStatus,
    isOfflineShop = false,
  } = props;
  const { styles } = useStyles();
  const { openTab } = useOpenTab();

  /**新增物流公司 */
  const linkToUserLogistics = useCallback(() => {
    openTab(routerMap.userLogistics.route);
  }, [openTab]);

  /**视频号小店 */
  const isWXSPHXD = currentPlatformTypeValue === platformTypeValueWx;
  /***快团团 */
  const isKtt = currentPlatformTypeValue === PlatformTypeEnum.快团团;
  /**抖音 */
  const isDy = currentPlatformTypeValue === PlatformTypeEnum.抖音;

  return (
    <Flex>
      <div className={styles.form_content} id="shop_info_anchor">
        <Form
          name="shop_info"
          labelWidth={100}
          form={form}
          enableUnsavedWarning={false}
        >
          <Partition
            title="基本信息"
            extraNode={
              <Col span={4}>
                <Form.Item
                  label="启用状态"
                  name="enable"
                  style={{ marginBottom: 0 }}
                  labelCol={{ span: 15 }}
                  wrapperCol={{ span: 4 }}
                  initialValue
                >
                  <Switch />
                </Form.Item>
              </Col>
            }
            className="px-0"
          >
            <Row>
              <Col span={11}>
                <Form.Item
                  label="店铺名称"
                  name="shopName"
                  rules={[{ required: true, message: '请输入店铺名称' }]}
                >
                  <Input placeholder="请输入店铺名称" />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item label="店铺简称" name="shortName">
                  <Input placeholder="请输入店铺简称" />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={11}>
                <Form.Item
                  label="默认仓库"
                  name="warehouseInfo"
                  rules={[{ required: true, message: '请选择默认仓库' }]}
                >
                  <WarehouseSelect
                    placeholder="请选择默认仓库"
                    labelInValue
                    fieldNames={{
                      label: 'warehouseName',
                      value: 'id',
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item
                  label="默认物流"
                  name="expressInfo"
                  rules={[{ required: true, message: '请选择默认物流' }]}
                >
                  <LogisticsCompanySelect
                    placeholder="请选择默认物流"
                    labelInValue
                    searchKey="searchKey"
                    fieldNames={{
                      label: 'key',
                      value: 'value',
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={11}>
                <Form.Item
                  label="默认收款账户"
                  name="settleAccountId"
                  rules={[{ required: true, message: '请选择默认收款账户' }]}
                >
                  <AccountSelect searchKey="searchKey" />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item
                  label="默认付款账户"
                  name="paySettleAccountId"
                  rules={[{ required: true, message: '请选择默认收款账户' }]}
                >
                  <AccountSelect searchKey="searchKey" />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={11}>
                <Form.Item label="店铺备注" name="remark">
                  <Input.TextArea placeholder="请输入店铺备注" />
                </Form.Item>
              </Col>
            </Row>
          </Partition>
          <Partition title="平台信息" className="px-0">
            <Row>
              <Col span={11}>
                <Form.Item
                  label="平台店铺账号/ID"
                  name="extShopId"
                  extra={isWXSPHXD ? '视频号小店appid' : null}
                  rules={[
                    {
                      required: isWXSPHXD,
                      message: '请输入平台店铺账号/ID',
                    },
                  ]}
                >
                  <Input disabled={!isWXSPHXD} placeholder="" />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item label="平台店铺名称" name="extShopName">
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>
          </Partition>
          <Partition title="发货信息" className="px-0">
            <Row>
              <Col span={11}>
                <Form.Item label="发件人姓名" name="deliverName">
                  <Input placeholder="请输入发件人姓名" />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item
                  label="发件人手机"
                  name="deliverMobile"
                  rules={[
                    {
                      pattern: mobileRegexp,
                      message: '请输入正确的号码',
                    },
                  ]}
                >
                  <Input placeholder="请输入发件人手机" maxLength={11} />
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Col span={11}>
                <Form.Item label="发件人地址" name="address">
                  <AddressCascader
                    placeholder="请选择发件人地址"
                    labelInValue
                  />
                </Form.Item>
              </Col>
              <Col span={11}>
                <Form.Item label="详细地址" name="deliverDetailAddress">
                  <Input.TextArea placeholder="请输入详细地址" />
                </Form.Item>
              </Col>
            </Row>
          </Partition>
          {basicShopType !== BasicShopType.ExpressShop && !isOfflineShop ? (
            <Partition title="同步设置" className="px-0">
              <div>1、商品设置</div>
              <Row>
                <Col span={6}>
                  <Form.Item
                    label=""
                    name="itemDownloadStatus"
                    valuePropName="checked"
                    style={{ marginBottom: 8 }}
                    initialValue
                    className={styles.form_item_style}
                  >
                    <Checkbox>自动下载店铺商品</Checkbox>
                  </Form.Item>
                  {isKtt ? (
                    <Form.Item
                      label=""
                      name="supplyItemDownloadStatus"
                      valuePropName="checked"
                      style={{ marginBottom: 8 }}
                      className={styles.form_item_style}
                    >
                      <Checkbox>自动下载供货商商品</Checkbox>
                    </Form.Item>
                  ) : null}
                </Col>
              </Row>
              <div>2、库存设置</div>
              <Row>
                <Col span={6}>
                  <Form.Item
                    label=""
                    name="stockSyncStatus"
                    valuePropName="checked"
                    style={{ marginBottom: 8 }}
                    className={styles.form_item_style}
                  >
                    <Checkbox>自动同步库存</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
              <div>3、订单设置</div>
              <Row>
                <Col span={12}>
                  <Form.Item
                    label=""
                    name="orderDownloadStatus"
                    valuePropName="checked"
                    style={{ marginBottom: 8 }}
                    initialValue
                    className={styles.form_item_style}
                  >
                    <Checkbox>自动下载店铺订单</Checkbox>
                  </Form.Item>
                  {isDy && basicShopType === BasicShopType.SimpleShop ? (
                    <Form.Item
                      label=""
                      name="vendorProxyOrderDownloadStatus"
                      valuePropName="checked"
                      style={{ marginBottom: 8 }}
                      className={styles.form_item_style}
                    >
                      <Checkbox>下载厂家代发订单</Checkbox>
                    </Form.Item>
                  ) : null}
                  {isKtt ? (
                    <Form.Item
                      label=""
                      name="supplyOrderDownloadStatus"
                      valuePropName="checked"
                      style={{ marginBottom: 8 }}
                      className={styles.form_item_style}
                    >
                      <Checkbox>自动下载供货商订单</Checkbox>
                    </Form.Item>
                  ) : null}
                  {isKtt && supplyOrderDownloadStatus ? (
                    <Form.Item
                      label=""
                      name="deliveryBeforePayStatus"
                      valuePropName="checked"
                      style={{ marginBottom: 8, marginLeft: 20 }}
                      className={styles.form_item_style}
                    >
                      <Checkbox>下载团长未支付订单（先货后款模式）</Checkbox>
                    </Form.Item>
                  ) : null}
                  <Form.Item
                    label=""
                    name="autoDeliver"
                    valuePropName="checked"
                    style={{ marginBottom: 8 }}
                    className={styles.form_item_style}
                  >
                    <Checkbox>自动预发货</Checkbox>
                  </Form.Item>
                </Col>
              </Row>
              {autoDeliver ? (
                <Row>
                  <Col span={6}>
                    <Form.Item
                      label=""
                      name="deliverPoint"
                      rules={[{ required: true, message: '请选择预发货节点' }]}
                      className={styles.form_item_style}
                    >
                      <Select
                        placeholder="请选择预发货节点"
                        options={autoDeliverTypeOptions}
                      />
                    </Form.Item>
                  </Col>
                  {deliverPoint === AutoDeliverType.PayTimeOut ? (
                    <Col span={17}>
                      <Form.Item label="订单付款后超过" labelCol={{ span: 7 }}>
                        <div className="flex items-center">
                          <Form.Item
                            name="afterPaidTime"
                            noStyle
                            rules={[{ required: true, message: '请输入' }]}
                          >
                            <InputNumber min={0} precision={1} />
                          </Form.Item>
                          <span className="ant-form-text ml-xs whitespace-nowrap">
                            小时自动发货
                          </span>
                        </div>
                      </Form.Item>
                    </Col>
                  ) : null}
                  {deliverPoint === AutoDeliverType.DeliveryTimeOut ? (
                    <Col span={17}>
                      <Form.Item
                        label="订单距离截止发货时间"
                        labelCol={{ span: 7 }}
                      >
                        <div className="flex items-center">
                          <Form.Item
                            name="beforeDeadlineTime"
                            noStyle
                            rules={[{ required: true, message: '请输入' }]}
                          >
                            <InputNumber min={0} precision={1} />
                          </Form.Item>
                          <span className="ant-form-text ml-xs whitespace-nowrap">
                            小时自动发货
                          </span>
                        </div>
                      </Form.Item>
                    </Col>
                  ) : null}
                </Row>
              ) : null}
              <div>4、售后设置</div>
              <Col span={24}>
                <Form.Item
                  label=""
                  name="afterSaleOrderDownloadStatus"
                  valuePropName="checked"
                  style={{ marginBottom: 8 }}
                  initialValue
                >
                  <Checkbox>自动下载店铺售后单</Checkbox>
                </Form.Item>
                {isKtt ? (
                  <Form.Item
                    label=""
                    name="supplyAfterSaleOrderDownloadStatus"
                    valuePropName="checked"
                    style={{ marginBottom: 8 }}
                  >
                    <Checkbox>自动下载供货商售后单</Checkbox>
                  </Form.Item>
                ) : null}
              </Col>
            </Partition>
          ) : null}
        </Form>
      </div>
    </Flex>
  );
};
