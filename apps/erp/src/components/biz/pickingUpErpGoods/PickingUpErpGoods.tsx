import {
  Modal,
  Flex,
  Radio,
  Form,
  Condition,
  Typography,
  Input,
  Button,
  Row,
  Col,
  Checkbox,
  LocalSearchSelect,
  RangePicker,
  type ModalRef,
  msgWarn,
} from '@slt/base-ui';

import {
  CaptureProductTypeEnum,
  enumToOptions,
  TaskManagementType,
} from '@slt/utils';
import {
  hubDockingERPGenerateAuthorizeUrl,
  hubDockingERPPage,
  hubDockingErpSettingsGet,
} from '@slt/services';
import { parseJSON } from '@slt/base-utils';
import {
  ByKeyword,
  GoodsJSTInfoFieldTypeEnum,
} from '@/pages/captureProductConfiguration/constants';
import { useMutation, useQuery } from '@slt/net-query';
import dayjs from 'dayjs';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { isNil } from 'lodash-es';
import useRequest from 'ahooks/lib/useRequest';
import { net } from '@slt/net';

import { useAsyncPolling } from '@/hooks/useCreatePolling';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { AuthorizeStates } from '@/pages/externalSystemConnection/useColumns';
import { getValidKeywordLength } from '@/pages/captureProductConfiguration/utils';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { noAuthMessage } from '@/constants/messageText';

type Props = {
  dockingId: string;
  trigger?: React.ReactNode;
  goodsType?: ProductType;
  isDefaultFirstErpSource?: boolean;
  onBeforeTriggerHandle?: () => boolean;
};

export enum ProductType {
  '单品' = 1,

  '组合品' = 2,
}

enum ProductMethod {
  '按修改时间抓取' = ' 1',

  '按创建时间抓取' = '2',

  '按商品编码抓取' = '3',
}
type FormValues = {
  erpDockingId: string;
  erpId: string;
  goodsType: ProductType;
  downloadGoodsType: ProductMethod;
  timeValue?: [dayjs.Dayjs, dayjs.Dayjs];
  includeItemType: number[];
  keywordType: ByKeyword;
  skuIds?: string;
  keywordList?: string;
};

export const PickingUpErpGoods = forwardRef((props: Props, ref) => {
  const {
    dockingId,
    goodsType = ProductType['单品'],
    trigger = <Typography.Link>抓取商品</Typography.Link>,
    onBeforeTriggerHandle = () => true,
    isDefaultFirstErpSource = true,
  } = props;
  const { openTab } = useOpenTab();
  const { authCheckMap } = useAuthCheckMap();

  const [form] = Form.useForm<FormValues>();
  const modalRef = useRef<ModalRef>(null);
  const { handleCreatePolling } = useAsyncPolling();
  const keywordType = Form.useWatch<ByKeyword>('keywordType', form);
  const downloadGoodsType = Form.useWatch<ProductMethod>(
    'downloadGoodsType',
    form,
  );

  const { data: erpData, reload: reloadErpData } = useQuery(
    hubDockingERPPage(),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  const erpSource = useMemo(() => {
    return erpData?.list?.map((item) => ({
      erpName: `${item.erpName}`,
      id: item.id,
    }));
  }, [erpData?.list]);

  const { runAsync } = useRequest(
    () =>
      net.fetch(
        hubDockingErpSettingsGet({
          dockingId,
          bizType: 1,
        }),
      ),
    {
      manual: true,
      onSuccess: (res) => {
        if (res?.data?.config) {
          const resObj = parseJSON<{
            echoKeywordList?: string;
            keywordList?: string;
          }>(res.data.config, 'object');
          form.setFieldsValue({
            ...resObj,
            keywordList: resObj?.echoKeywordList ?? resObj?.keywordList,
          });
        }
      },
    },
  );

  const handleConfirm = (cb?: () => void) => {
    void form.validateFields().then((values: FormValues) => {
      void handleCreatePolling({
        taskCode: TaskManagementType.手动抓取Erp商品,
        condition: {
          ...values,
          beginTime: dayjs(values?.timeValue?.[0]).format(
            'YYYY-MM-DD HH:mm:ss',
          ),
          endTime: dayjs(values?.timeValue?.[1])
            .endOf('day')
            .format('YYYY-MM-DD HH:mm:ss'),
          keywordType: keywordType || 0,
          downloadType: CaptureProductTypeEnum.手动抓取,
          keywordList: values?.keywordList?.replace(/\n+/g, ',')?.split(','),
          skuIds: values?.skuIds?.replace(/\n+/g, ','),
        },
        isOpenStart: true,
      });
      cb?.();
    });
  };

  const afterOpenChange = useCallback(
    (open: boolean) => {
      open && runAsync();
    },
    [runAsync],
  );

  const onBeforeTrigger = useCallback(() => {
    if (!onBeforeTriggerHandle()) {
      return false;
    }

    form.resetFields();
    reloadErpData();
    if (isDefaultFirstErpSource) {
      form.setFieldsValue({
        erpDockingId: erpSource?.[0]?.id,
      });
    } else {
      form.setFieldsValue({
        erpDockingId: dockingId,
      });
    }

    return true;
  }, [
    dockingId,
    erpSource,
    form,
    isDefaultFirstErpSource,
    onBeforeTriggerHandle,
    reloadErpData,
  ]);

  useImperativeHandle(ref, () => ({
    onOpen: () => modalRef.current?.onOpen(),
  }));

  return (
    <Modal
      title="手动抓取ERP商品"
      type="edit"
      ref={modalRef}
      size="xl"
      trigger={trigger}
      afterOpenChange={afterOpenChange}
      onBeforeTrigger={onBeforeTrigger}
      okText="立即抓取"
      onOk={handleConfirm}
    >
      <Form
        form={form}
        className="w-full"
        enableUnsavedWarning={false}
        initialValues={{
          goodsType,
          downloadGoodsType: ProductMethod['按修改时间抓取'],
        }}
      >
        <Flex justify="space-between">
          <Form.Item
            name="erpDockingId"
            label="抓取ERP来源"
            className="mb-[8px] ml-[0px] w-[55%]"
            rules={[{ required: true }]}
          >
            <LocalSearchSelect
              maxTagCount={1}
              options={erpSource}
              fieldNames={{
                label: 'erpName',
                value: 'id',
              }}
              placeholder="请选择"
            />
          </Form.Item>
          <Flex gap={8}>
            <Button
              onClick={() => {
                if (
                  !authCheckMap.externalSystemConnection.captureProductsSetting
                ) {
                  msgWarn(noAuthMessage);
                  return;
                }

                openTab(routerMap.captureProductConfiguration.route, {
                  search: {
                    tabKey: dockingId,
                  },
                });
              }}
            >
              抓取商品设置
            </Button>
            <Button
              onClick={() => {
                openTab(routerMap.erpGoodsCaptureRecord.route, {
                  search: {
                    dockingId,
                  },
                });
              }}
            >
              抓取记录
            </Button>
          </Flex>
        </Flex>
        <Row className="pl-[28px]">
          <Col span="2" />
          <Col span="22">
            <Flex vertical>
              <Typography.Text>
                1、系统仅抓取
                <Typography.Text type="warning"> 启用</Typography.Text>
                状态下的商品；商品类目、商品品牌、商品标签、商品供应商会跟随商品自动抓取，如果系统中不存在则会自动新增
              </Typography.Text>
              <Typography.Text>
                2、系统按照聚水潭
                <Typography.Text type="warning">
                  商品维度（SKU）抓取
                </Typography.Text>
                ，抓取前请先配置书链通商品与三方系统商品的字段对应关系
              </Typography.Text>
              <Typography.Text>
                3、若抓取的商品编码/组合编码在系统中已存在，则会更新商品信息
              </Typography.Text>
            </Flex>
          </Col>
        </Row>

        <Form.Item
          label="抓取商品类型"
          name="goodsType"
          className="mb-[8px]"
          rules={[{ required: true }]}
        >
          <Radio.Group options={enumToOptions(ProductType)} />
        </Form.Item>
        <Form.Item
          label="抓取商品方式"
          name="downloadGoodsType"
          rules={[{ required: true }]}
          className="mb-[8px]"
        >
          <Radio.Group options={enumToOptions(ProductMethod)} />
        </Form.Item>
        <Condition
          visible={downloadGoodsType !== ProductMethod['按商品编码抓取']}
        >
          <Row className="pl-[95px]">
            <Form.Item
              label=""
              name="timeValue"
              wrapperCol={{ span: 24 }}
              rules={[
                {
                  validator: (_, value) => {
                    if (!value) {
                      return Promise.reject(new Error('请选择日期'));
                    }

                    if (value && value.length === 2) {
                      const startDate = dayjs(value[0]);
                      const endDate = dayjs(value[1]);
                      const diffInDays = endDate.diff(startDate, 'day');

                      if (diffInDays > 180) {
                        return Promise.reject(
                          new Error('时间跨度范围最大支持半年'),
                        );
                      }
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <RangePicker allowEmpty={[true, true]} minDate={dayjs('1990')} />
            </Form.Item>
          </Row>
          <Form.Item
            label="抓取商品属性"
            name="includeItemType"
            className="mb-[12px]"
            rules={[{ required: true }]}
          >
            <Checkbox.Group
              options={enumToOptions(GoodsJSTInfoFieldTypeEnum)}
            />
          </Form.Item>
          <Form.Item
            label="抓取商品方式"
            name="keywordType"
            className="mb-[8px]"
            rules={[{ required: true }]}
          >
            <Radio.Group>
              <Radio value={ByKeyword['不设置关键字']}>不设置关键字</Radio>
              <Radio value={ByKeyword['仅抓取商品名称包含关键字的商品']}>
                仅抓取商品名称
                <Typography.Text type="warning">包含</Typography.Text>
                关键字的商品
              </Radio>
              <Radio value={ByKeyword['仅抓取商品名称不包含关键字的商品']}>
                仅抓取商品名称
                <Typography.Text type="warning">不包含</Typography.Text>
                关键字的商品
              </Radio>
            </Radio.Group>
          </Form.Item>
        </Condition>
        <Condition
          visible={downloadGoodsType === ProductMethod['按商品编码抓取']}
        >
          <Form.Item
            label=""
            name="skuIds"
            className="ml-[95px]"
            rules={[
              {
                validator: (_, value) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  if (getValidKeywordLength(value) > 200) {
                    return Promise.reject(new Error('最多输入200个商品编码'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.TextArea
              placeholder="请输入商品编码，多个商品请用英文逗号隔开，或回车换行输入，一次性最多输入200个商品编码"
              rows={4}
            />
          </Form.Item>
        </Condition>
        <Condition
          visible={
            !isNil(keywordType) ? keywordType !== ByKeyword.不设置关键字 : false
          }
        >
          <Form.Item
            label=" "
            name="keywordList"
            className="mb-[12px] ml-[85px]"
            rules={[
              {
                validator: (_, value) => {
                  if (!value) {
                    return Promise.reject(new Error('请输入关键字'));
                  }

                  if (getValidKeywordLength(value) > 20) {
                    return Promise.reject(new Error('最多输入20个关键字'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.TextArea
              placeholder="请输入关键字，多个关键字请用英文逗号隔开，或回车换行输入，最多支持20个关键字，超过后系统将不会读取"
              rows={4}
              className="w-[100%] [@media(min-width:1560px)]:w-[75%]"
            />
          </Form.Item>
        </Condition>
      </Form>
    </Modal>
  );
});
