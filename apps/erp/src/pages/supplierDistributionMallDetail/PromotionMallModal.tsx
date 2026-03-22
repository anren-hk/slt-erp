import {
  Button,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  Modal,
  PlusOutlined,
  Radio,
  Row,
  Select,
  Spin,
  SysTooltip,
  Typography,
  message,
  msgError,
  msgSuccess,
  useAuthProps,
  type TableColumnType,
  GoodsImage,
} from '@slt/base-ui';
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import {
  promotionChannelsOptions,
  promotionContentOptions,
  promotionContentTypeEnum,
} from './constants';

import { copyToClipboard, type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  MarketGoodsSearchBy,
  MarketGoodsSortType,
  bmsDistributionMallSpuListUrl,
  promotionChannelMallPopupDetail,
  promotionChannelSetting,
  promotionChannelUserList,
  type MarketGoodsSpuBossVO,
} from '@slt/services';
import { useUpdateEffect } from 'ahooks';
import { createStyles } from 'antd-style';
import { cloneDeep, isEmpty } from 'lodash-es';
import type { PromotionChannelsModalProps } from '../mallPromotionChannels/MallPromotionChannelsScreen';
import { PromotionChannelsModal } from '../mallPromotionChannels/PromotionChannelsModal';
import { AddMarketGoodsModal, type QueryFormListItem } from '@slt/biz-ui';
import { PLACEHOLDER } from '@slt/utils';

type Props = {
  children: (
    onClick: (contactId: string, selectedProduct?: any[]) => void,
  ) => ReactElement;
  //是否disabled推广渠道checkbox和推广渠道列表Select
  isDisabledChannelCheckboxAndSelect?: boolean;
  //是否显示新增渠道button
  isShowAddChannelBtn?: boolean;
  // 推广内容的初始选中，1：推广商城，2：推广商品
  initialPromotionContent?: 1 | 2;
  //表单提示
  customFormTips?: ReactElement;
  //表单的title
  promotionTitle?: string;
  // 推广渠道的name
  linkUrlLabel?: string;
  // 是否展示form里面指定的表单项
  showHiddenFormItemList?: string[];
};

const tableColumns: TableColumnType<MarketGoodsSpuBossVO>[] = [
  {
    title: '图片',
    key: 'mainFirstImg',
    render: (url: string) => {
      return url ? <GoodsImage src={url} size="small" /> : PLACEHOLDER;
    },
  },
  {
    title: '商品编码',
    key: 'platformDistributionSpuNo',
    width: 'remark',
    ellipsis: true,
  },
  {
    title: '资料名称',
    key: 'platformDistributionSpuName',
    width: 'remark',
    ellipsis: true,
  },
  { title: 'ISBN', key: 'isbn', width: 'remark', ellipsis: true },
  {
    title: '图书名称',
    key: 'bookName',
    ellipsis: true,
  },
];

const searchColumns: QueryFormListItem[] = [
  {
    type: 'collection',
    fieldProps: {
      nameOptions: [
        {
          type: 'input',
          formItemProps: {
            label: '快速查询',
            name: 'commonQuery',
          },
          fieldProps: {
            placeholder: `请输入请输入商品名称、ISBN搜索查询`,
            allowClear: true,
          },
        },
        {
          type: 'batchInput',
          formItemProps: {
            label: '商品编码',
            name: 'platformDistributionSpuNoList',
          },
          fieldProps: {
            placeholder: `请输入商品编码`,
            allowClear: true,
            showConfig: false,
          },
        },
        {
          type: 'batchInput',
          formItemProps: {
            label: 'ISBN',
            name: 'isbnList',
          },
          fieldProps: {
            placeholder: '请输入ISBN',
            allowClear: true,
            showConfig: false,
          },
        },
        {
          type: 'input',
          formItemProps: {
            label: '图书名称',
            name: 'bookName',
          },
          fieldProps: {
            placeholder: '请输入图书名称',
            allowClear: true,
          },
        },
      ],
    },
  },
];

const PromotionMallModal = (props: Props) => {
  const {
    children,
    isShowAddChannelBtn = true,
    isDisabledChannelCheckboxAndSelect = false,
    initialPromotionContent = 1,
    customFormTips = <></>,
    promotionTitle = '推广商城',
    linkUrlLabel = '推广链接' + ':',
    showHiddenFormItemList = ['promotionContent'],
  } = props;
  const { hasAuth: showAddBtn } = useAuthProps({
    authId: '976',
  });
  const [loading, setLoading] = useState(false);
  const [contactId, setContactId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const userPromotionChannelsListRef = useRef([]);
  const [userPromotionChannelsInfo, setUserPromotionChannelsInfo] =
    useState('');

  const promotionChannelsModalRef = useRef<PromotionChannelsModalProps>(null);
  const [form] = Form.useForm();
  const selectPromotionChannels = Form.useWatch('promotionChannels', { form });
  const channelIdValue = Form.useWatch('channelId', { form });
  const { styles } = useStyles();

  const [marketGoodsIdArr, setMarketGoodsIdArr] = useState<
    { id: string; platformDistributionSpuName?: string }[]
  >([]);

  const { mutate: promotionChannelMallPopupDetailMutate } = useMutation(
    promotionChannelMallPopupDetail,
  );

  const { mutate: promotionChannelUserListMutate } = useMutation(
    promotionChannelUserList,
  );

  const { mutate: promotionChannelSettingMutate } = useMutation(
    promotionChannelSetting,
  );

  const getChannelsList = () => {
    promotionChannelUserListMutate({
      page: 1,
      pageSize: 200,
      enable: true,
    }).then((res) => {
      const arr = res.data?.list.map((val) => {
        return {
          label: `${val.channelName}/${val.contactPerson}/${val.contactMobile}`,
          customLabel: `${val.channelName}`,
          value: val.id,
          contactId: val.contactId,
          contactMobile: val.contactMobile,
          contactPerson: val.contactPerson,
        };
      });
      userPromotionChannelsListRef.current = arr;
    });
  };

  //推广内容
  const promotionContent = Form.useWatch('promotionContent', { form });

  const isShowHiddenFormItemList = useCallback(
    (name: string) => {
      if (showHiddenFormItemList.length) {
        const isHasFormItem = showHiddenFormItemList.find((v) => v === name);
        return isHasFormItem ? true : false;
      } else {
        return false;
      }
    },
    [form],
  );

  const showModal = useCallback(
    (contactId = '', selectedProduct: any[] = []) => {
      getChannelsList();
      setMarketGoodsIdArr(selectedProduct);
      setContactId(contactId);
      setModalOpen(true);
    },
    [],
  );

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
    setContactId('');
    setMarketGoodsIdArr([]);
  }, [form]);

  const isValueInArrayHandle = (channelId) => {
    return userPromotionChannelsListRef.current.some(
      (item) => item.value === String(channelId),
    );
  };

  const getPromotionChannelMallPopupDetail = (
    contactIdParams = 0,
    isSetPromotionChannels = true,
  ) => {
    setLoading(true);
    promotionChannelMallPopupDetailMutate({
      contactId: contactIdParams,
    })
      .then((res) => {
        if (res.data && !isEmpty(res.data)) {
          const {
            channelId,
            needReview,
            linkUrl,
            merchantName,
            merchantDescription,
            contactPerson,
            contactMobile,
            promotionContent,
          } = res.data;
          if (channelId) {
            if (isSetPromotionChannels && isValueInArrayHandle(channelId)) {
              form.setFieldsValue({
                promotionChannels: [1],
              });
            }

            form.setFieldsValue({
              // promotionChannels: [1],
              channelId: isValueInArrayHandle(channelId) ? channelId : null,
            });
          }
          if (needReview) {
            if (isSetPromotionChannels) {
              const promotionChannelsArr =
                form.getFieldValue('promotionChannels') ?? [];

              form.setFieldsValue({
                promotionChannels: [...promotionChannelsArr, 2],
              });
            }
          }

          form.setFieldsValue({
            linkUrl,
            merchantName:
              merchantName && merchantName.length > 15
                ? `${merchantName.slice(0, 15)}`
                : merchantName,
            merchantDescription,
            // promotionContent,
          });
          setUserPromotionChannelsInfo(
            `${contactPerson ?? ''} ${contactMobile ?? ''}`,
          );
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
  };

  useUpdateEffect(() => {}, [selectPromotionChannels]);

  useEffect(() => {
    if (contactId) {
      getPromotionChannelMallPopupDetail(contactId);
    }
  }, [contactId]);

  const copyToClipboardData = () => {
    if (promotionContent === promotionContentTypeEnum.推广商品) {
      if (!marketGoodsIdArr.length) {
        message.info('请添加推广商品');
        return;
      }
    }

    const paramsObj: CommonRecord = cloneDeep(
      form.getFieldsValue() as CommonRecord,
    );
    if (
      promotionContent === promotionContentTypeEnum.推广商城 &&
      !paramsObj.merchantName
    ) {
      msgError('请输入商家名称');
      return;
    }

    const value = form.getFieldValue('linkUrl');
    copyToClipboard(value);
    msgSuccess('复制成功');

    formSubmit();
  };

  const onSelectGoods = useCallback(
    async (list: Array<MarketGoodsSpuBossVO>) => {
      const arr = list.map((r) => {
        return {
          id: r.id,
          platformDistributionSpuName: r.platformDistributionSpuName,
        };
      });
      setMarketGoodsIdArr(arr);
    },
    [],
  );

  const formSubmit = useCallback(
    (fn = () => {}) => {
      const paramsObj: CommonRecord = cloneDeep(
        form.getFieldsValue() as CommonRecord,
      );
      const success = true;

      if (
        promotionContent === promotionContentTypeEnum.推广商城 &&
        !paramsObj.merchantName
      ) {
        return false;
      }
      if (promotionContent === promotionContentTypeEnum.推广商品) {
        paramsObj.marketGoodsIds = marketGoodsIdArr.map((val) => val.id);
      }
      if (selectPromotionChannels?.includes(1)) {
        paramsObj.contactId = contactId;
      }

      delete paramsObj.promotionChannels;

      try {
        promotionChannelSettingMutate({
          ...paramsObj,
          needReview: selectPromotionChannels?.includes(2) ? 1 : 0,
        })
          .then(({ data }) => {
            if (data) {
              fn();
            }
            return success;
          })
          .catch(() => {
            return false;
          });
      } catch (error) {
        message.error('系统出现异常，请联系管理员');
        return false;
      }
    },
    [
      form,
      marketGoodsIdArr,
      contactId,
      promotionContent,
      selectPromotionChannels,
    ],
  );

  const handleBlur = (name: string) => {
    return <T extends HTMLInputElement | HTMLTextAreaElement>(
      e: React.FocusEvent<T>,
    ) => {
      form.validateFields([name]).finally(() => {
        formSubmit(() => message.success('设置成功'));
      });
    };
  };

  // const handleMerchantNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const value = e.target.value;
  //   if (value.length > 15) {
  //     form.setFieldsValue({ merchantName: value.slice(0, 15) });
  //   } else {
  //     form.setFieldsValue({ merchantName: value });
  //   }
  // };

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="edit"
        title={promotionTitle}
        open={modalOpen}
        size="m"
        destroyOnClose
        okText="提交"
        footer={false}
        onCancel={closeModal}
      >
        <Spin spinning={loading}>
          {customFormTips}
          <Form
            id="PromotionMallForm"
            className="w-full"
            form={form}
            initialValues={{
              promotionContent: initialPromotionContent,
              merchantName: '',
            }}
          >
            <Form.Item
              label="推广渠道："
              name="promotionChannels"
              className="mb-xxs"
            >
              <Checkbox.Group>
                {promotionChannelsOptions.map((val) => {
                  return (
                    <Checkbox
                      key={val.value}
                      disabled={
                        val.label === '合作需要二次审核'
                          ? false
                          : isDisabledChannelCheckboxAndSelect
                      }
                      value={val.value}
                      onChange={(val) => {
                        if (val.target.value === 1 && val.target.checked) {
                          getPromotionChannelMallPopupDetail(contactId, false);
                        } else if (
                          val.target.value === 1 &&
                          !val.target.checked
                        ) {
                          getPromotionChannelMallPopupDetail(0, false);
                        }
                      }}
                    >
                      {val.label} &nbsp;
                      <SysTooltip title={val.tips} placement="top" />
                    </Checkbox>
                  );
                })}
              </Checkbox.Group>
            </Form.Item>

            {selectPromotionChannels?.includes(1) ? (
              <Flex vertical className="mb-lg bg-layout py-sm">
                <Row gutter={10} className="w-full">
                  <Col span={3} />
                  <Col
                    span={16}
                    style={{
                      height: '40px',
                      marginBottom:
                        channelIdValue && userPromotionChannelsInfo
                          ? '0px'
                          : '15px',
                    }}
                  >
                    <Form.Item
                      label=""
                      name="channelId"
                      rules={[
                        {
                          required: true,
                          message: '请选择渠道',
                        },
                      ]}
                    >
                      <Select
                        disabled={isDisabledChannelCheckboxAndSelect}
                        placeholder="请选择渠道"
                        optionLabelProp="customLabel"
                        onChange={(_, value: any) => {
                          setContactId(value.contactId);
                          // setMarketGoodsIdArr([]);
                          setUserPromotionChannelsInfo(
                            `${value.contactPerson} ${value.contactMobile}`,
                          );
                        }}
                        options={userPromotionChannelsListRef.current}
                      />
                    </Form.Item>
                  </Col>
                  {isShowAddChannelBtn && showAddBtn ? (
                    <Col span={5} className="mt-[5px]">
                      <Typography.Link
                        onClick={() => {
                          promotionChannelsModalRef.current?.openModal();
                        }}
                      >
                        &nbsp;
                        <PlusOutlined />
                        &nbsp;新增渠道
                      </Typography.Link>
                      <PromotionChannelsModal
                        ref={promotionChannelsModalRef}
                        submitSuccessAfterFunction={getChannelsList}
                      />
                    </Col>
                  ) : (
                    <></>
                  )}
                </Row>
                {channelIdValue && userPromotionChannelsInfo ? (
                  <Row>
                    <Col span={3} />
                    <Col span={21}>
                      <span className="mb-7">{userPromotionChannelsInfo}</span>
                    </Col>
                  </Row>
                ) : (
                  <></>
                )}
              </Flex>
            ) : (
              <></>
            )}
            <Row>
              <Col span={20}>
                <Form.Item
                  label={linkUrlLabel}
                  name="linkUrl"
                  rules={[{ required: true, message: '请输入推广链接' }]}
                >
                  <Input
                    onCopy={(e) => e.preventDefault()}
                    disabled
                    placeholder="请输入推广链接"
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Button onClick={copyToClipboardData} type="primary">
                  复制链接
                </Button>
              </Col>
            </Row>
            <Form.Item
              label="推广内容："
              name="promotionContent"
              rules={[{ required: true, message: '请选择推广内容' }]}
              className={
                isShowHiddenFormItemList('promotionContent')
                  ? styles.hidden
                  : ''
              }
            >
              <Radio.Group
                // defaultValue={AnnouncementTypeEnum.versionUpdate}
                options={promotionContentOptions}
              />
            </Form.Item>

            {promotionContent == promotionContentTypeEnum.推广商城 ? (
              <>
                <Form.Item
                  label="商家名称："
                  name="merchantName"
                  rules={[{ required: true, message: '请输入商家名称' }]}
                  className={
                    isShowHiddenFormItemList('merchantName')
                      ? styles.hidden
                      : ''
                  }
                >
                  <Input
                    placeholder="请输入商家名称"
                    maxLength={15}
                    onBlur={handleBlur('merchantName')}
                  />
                </Form.Item>
                <Form.Item
                  label="商家描述："
                  name="merchantDescription"
                  className={
                    isShowHiddenFormItemList('merchantDescription')
                      ? styles.hidden
                      : ''
                  }
                >
                  <Input.TextArea
                    onBlur={handleBlur('merchantDescription')}
                    showCount
                    maxLength={20}
                    allowClear
                    placeholder="请输入商家描述"
                  />
                </Form.Item>
              </>
            ) : (
              <Row style={{ marginTop: '-10px' }}>
                <Col span={3} />
                <Col
                  span={21}
                  style={{ border: '1px solid #D9D9D9' }}
                  className="px-[12px] py-[8px]"
                >
                  <div className="mb-[8px]">手动添加</div>
                  <Flex justify="space-between">
                    <div>
                      已添加商品 &nbsp;
                      <Typography.Link>
                        {marketGoodsIdArr.length}
                      </Typography.Link>
                      &nbsp; 个商品
                    </div>
                    <AddMarketGoodsModal
                      limitSelectedProducts={{
                        num: 100,
                        message: (num) =>
                          `推广商品时，最多支持添加${num}个商品`,
                      }}
                      title="添加商品"
                      searchColumn={searchColumns}
                      tableColumn={tableColumns}
                      tableListRequestUrl={bmsDistributionMallSpuListUrl}
                      trigger={(onClick) => {
                        return (
                          <Typography.Link onClick={onClick}>
                            &nbsp;
                            <PlusOutlined />
                            &nbsp; 添加商品
                          </Typography.Link>
                        );
                      }}
                      tableId="1734428876"
                      selectionType="checkbox"
                      extraParams={{
                        searchBy: MarketGoodsSearchBy['管理后台查询'],
                        onlineStatus: 1,
                        sortType: MarketGoodsSortType.BossOnline,
                      }}
                      echoData={() => {
                        return marketGoodsIdArr.map((val) => ({
                          id: val.id,
                          platformDistributionSpuName:
                            val.platformDistributionSpuName,
                        }));
                      }}
                      onOk={onSelectGoods}
                    />
                  </Flex>
                </Col>
              </Row>
            )}
          </Form>
        </Spin>
      </Modal>
    </Fragment>
  );
};

const useStyles = createStyles(({ css }) => ({
  hidden: css`
    display: none;
  `,
}));

export default PromotionMallModal;
