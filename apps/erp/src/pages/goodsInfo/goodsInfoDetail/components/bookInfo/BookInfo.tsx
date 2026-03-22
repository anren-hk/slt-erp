import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { EditableTableRef, FormInstance } from '@slt/base-ui';
import {
  ApiSelect,
  Col,
  Condition,
  ConfigProvider,
  DatePicker,
  DeleteOutlined,
  DownOutlined,
  EditableTable,
  ExclamationCircleOutlined,
  Flex,
  Form,
  Input,
  InputNumber,
  Modal,
  PlusOutlined,
  Row,
  Select,
  Space,
  Typography,
  UpOutlined,
  usePageContext,
  WangEditor,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  bossBookBindingSelectInput,
  bossBookPaperSelectInput,
  bossBookPublisherSelectInput,
  type GoodsSpuVO,
} from '@slt/services';
import {
  FormItemKey,
  formValidatorWithDefaultPropertyCode,
  IsVolume,
  maxInputInt,
  maxInputPrice,
  maxInputWeight,
  textMaxInputInt,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import type { Key, RefObject } from 'react';
import { useCallback, useMemo, useState } from 'react';
import { gutter } from '../../constants/gutter';
import type { SelectedBookDTO, VolumeInfo } from '../../types';
import { BooksState, isVolumeOptions } from '../../types';
import { IsbnTableSelect } from '../IsbnTableSelect/IsbnTableSelect';
import {
  CommonTipsMessage,
  FailedTipsMessage,
  PendingTipsMessage,
  UpdateTipsMessage,
} from './TipsMessage';
import { handleBatchModifyDistributionPrice } from '@/utils/price';
import { useDistributionLevelPriceConfig } from '@/hooks/data/useDistributionLevelPriceConfig';
import { isNil } from 'lodash-es';
import type { GoodsSpuVOFormValues } from '../../goodsInfoDetail';

type Props = {
  type: 'add' | 'edit' | 'view';
  form: FormInstance<GoodsSpuVOFormValues>;
  dataSource: VolumeInfo[];
  selectedRowKeys: Key[];
  selectedBook?: SelectedBookDTO;
  isBookType: boolean;
  isSelectedBookInfo?: boolean;
  distributionType?: string;
  draftGoodsId?: string;
  goodsId?: string;
  saleInfoEditableTableRef: RefObject<EditableTableRef>;
  onVolumeTableChange: (newDataSource: VolumeInfo[]) => void;
  onAddVolume: () => void;
  onDeleteVolume: () => void;
  onSelectedRowKeys: (keys: Key[]) => void;
  handleSelectedBookInfo: (value: string, selected: CommonRecord) => void;
  onSaveToDraftAndNotClose: () => Promise<string | undefined>;
  handleUpdateBookInfo: () => void;
};

export const BookInfo = (props: Props) => {
  const {
    type,
    form,
    dataSource,
    selectedRowKeys,
    isBookType,
    isSelectedBookInfo,
    distributionType,
    selectedBook,
    draftGoodsId,
    goodsId,
    saleInfoEditableTableRef,
    onVolumeTableChange,
    onAddVolume,
    onDeleteVolume,
    onSelectedRowKeys,
    handleSelectedBookInfo,
    onSaveToDraftAndNotClose,
    handleUpdateBookInfo,
  } = props;

  const { levelPriceConfig } = useDistributionLevelPriceConfig({ type: 1 });

  const { id } = usePageContext();

  const isViewMode = type === 'view';

  const isDistributionGoods = distributionType === '2';

  const { styles } = useStyles();

  const isVolume = Form.useWatch('isVolume', form);

  const [isShowMore, setIsShowMore] = useState<boolean>(false);

  const { openTab } = useOpenTab();

  const onClickShowMore = useCallback(() => {
    setIsShowMore((prev) => !prev);
  }, []);

  const onClickToErrorCorrect = useCallback(() => {
    const content = (
      <Flex vertical>
        <Typography.Text>
          1、去纠错，可继续保存当前商品信息；若新增商品信息未保存，系统会自动保存到【草稿箱】
        </Typography.Text>
        <Typography.Text>
          2、资料纠错审核通过，系统会自动更新该商品的图书属性信息
        </Typography.Text>
      </Flex>
    );

    Modal.confirm({
      title: '是否确认要去做标品纠错',
      content,
      onOk: async () => {
        if (type === 'add') {
          if (draftGoodsId) {
            openTab(routerMap.bookInfoEdit.route, {
              search: {
                id: selectedBook?.id,
                goodsId: draftGoodsId,
              },
            });
          } else {
            const tempGoodsId = await onSaveToDraftAndNotClose();
            openTab(routerMap.bookInfoEdit.route, {
              search: {
                id: selectedBook?.id,
                goodsId: tempGoodsId,
              },
            });
          }
        } else {
          openTab(routerMap.bookInfoEdit.route, {
            search: {
              id: selectedBook?.id,
              goodsId,
            },
          });
        }
      },
    });
  }, [
    type,
    draftGoodsId,
    openTab,
    selectedBook?.id,
    onSaveToDraftAndNotClose,
    goodsId,
  ]);

  const onClickUpdateNew = useCallback(() => {
    const { bookState, ...rest } = selectedBook ?? {};
    handleSelectedBookInfo(selectedBook?.isbn ?? '', rest ?? {});
    handleUpdateBookInfo();
  }, [handleSelectedBookInfo, selectedBook, handleUpdateBookInfo]);

  const bookInfoAlertMsg = useMemo(() => {
    const { bookState, auditReason } = selectedBook ?? {};

    switch (bookState) {
      case BooksState['标品变更审核通过']:
        return <UpdateTipsMessage onUpdate={onClickUpdateNew} />;
      case BooksState['待审核']:
        return <PendingTipsMessage />;
      case BooksState['审核未通过']:
        return (
          <FailedTipsMessage
            auditReason={auditReason}
            onErrorCorrect={onClickToErrorCorrect}
          />
        );
      default:
        return <CommonTipsMessage onErrorCorrect={onClickToErrorCorrect} />;
    }
  }, [onClickToErrorCorrect, onClickUpdateNew, selectedBook]);

  return (
    <Flex vertical id={'bookInfo' + id} className={styles.container}>
      <Flex align="flex-end" justify="space-between" gap="small">
        <Typography.Title
          level={4}
          onClick={() => {
            const element = document.getElementById('bookInfo');
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        >
          图书属性
        </Typography.Title>
        {selectedBook && isBookType && !isViewMode ? (
          <ConfigProvider
            theme={{
              components: {
                Alert: {
                  defaultPadding: '2px 8px',
                },
              },
            }}
          >
            <Flex vertical>{bookInfoAlertMsg}</Flex>
          </ConfigProvider>
        ) : null}
      </Flex>
      <Flex vertical gap={12}>
        {/* 关键信息 */}
        <Flex vertical>
          <Typography.Text className={styles.subTitle}>
            关键属性
          </Typography.Text>
          <Row gutter={gutter}>
            <Col span={6}>
              <Form.Item
                label="ISBN"
                name="isbn"
                required={isBookType}
                rules={[
                  {
                    required: isBookType ? true : false,
                    message: '请输入ISBN',
                  },
                  {
                    validator: (a, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.ISBN,
                        value,
                        'string',
                      ),
                  },
                ]}
                validateTrigger="onBlur"
              >
                <IsbnTableSelect
                  disabled={
                    isViewMode || isSelectedBookInfo || isDistributionGoods
                  }
                  offset={[-12, 8]}
                  onSelect={handleSelectedBookInfo}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="图书名称"
                name="bookName"
                required={isBookType}
                rules={[
                  {
                    required: isBookType ? true : false,
                    message: '请输入图书名称',
                  },
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.图书名称,
                        value,
                        'string',
                      ),
                  },
                ]}
              >
                <Input
                  placeholder="请输入"
                  showCount
                  maxLength={50}
                  disabled={
                    isViewMode || isSelectedBookInfo || isDistributionGoods
                  }
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="定价"
                name="price"
                required={isBookType}
                rules={[
                  {
                    required: isBookType ? true : false,
                    message: '请输入定价',
                  },
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.定价,
                        value,
                        'number',
                      ),
                  },
                ]}
              >
                <InputNumber
                  placeholder="请输入"
                  min={0}
                  precision={2}
                  max={maxInputPrice}
                  disabled={
                    isViewMode || isSelectedBookInfo || isDistributionGoods
                  }
                  onChange={(value) => {
                    const skuInfoList = form.getFieldValue(
                      'skuInfoList',
                    ) as CommonRecord[];
                    const newSkuInfoList = handleBatchModifyDistributionPrice(
                      skuInfoList,
                      'price',
                      !isNil(value) ? Number(value) : undefined,
                      levelPriceConfig,
                    );
                    form.setFieldsValue({
                      skuInfoList: newSkuInfoList,
                    });
                    saleInfoEditableTableRef?.current?.validateFields();
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="出版时间"
                name="publishDate"
                required={isBookType}
                rules={[
                  {
                    required: isBookType ? true : false,
                    message: '请选择出版时间',
                  },
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.出版时间,
                        value,
                        'date',
                      ),
                  },
                ]}
              >
                <DatePicker
                  placeholder="请选择"
                  className={styles.dataPicker}
                  picker="month"
                  disabled={
                    isViewMode || isSelectedBookInfo || isDistributionGoods
                  }
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="出版社"
                name="publisher"
                required={isBookType}
                rules={[
                  {
                    required: isBookType ? true : false,
                    message: '请选择出版社',
                  },
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.出版社,
                        value,
                        'select',
                      ),
                  },
                ]}
              >
                <ApiSelect
                  placeholder="请选择"
                  labelInValue
                  request={bossBookPublisherSelectInput}
                  disabled={
                    isViewMode || isSelectedBookInfo || isDistributionGoods
                  }
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="作者"
                name="author"
                rules={[
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.作者,
                        value,
                        'string',
                      ),
                  },
                ]}
              >
                <Input
                  placeholder="请输入"
                  showCount
                  maxLength={50}
                  disabled={
                    isViewMode || isSelectedBookInfo || isDistributionGoods
                  }
                />
              </Form.Item>
            </Col>
          </Row>
        </Flex>

        {/* 其他属性 */}
        <Flex vertical gap={4}>
          <Typography.Text className={styles.subTitle}>
            其他属性
            <Typography.Text type="secondary" className="ml-lg">
              <ExclamationCircleOutlined className="pr-xs" />
              其他属性显示内容均来源于书链通图书标品库，请谨慎修改并保证正确，否则可能会引起交易纠纷，书链通不承担责任
            </Typography.Text>
          </Typography.Text>
          <Flex vertical>
            <Typography.Text className={styles.miniTitle}>
              1.基本信息
            </Typography.Text>
            <Row gutter={gutter}>
              <Col span={6}>
                <Form.Item
                  label="CIP"
                  name="cip"
                  rules={[
                    {
                      validator: (_, value) =>
                        formValidatorWithDefaultPropertyCode(
                          FormItemKey.cip,
                          value,
                          'string',
                        ),
                    },
                  ]}
                >
                  <Input
                    placeholder="请输入"
                    showCount
                    maxLength={50}
                    allowClear
                    disabled={isViewMode || isDistributionGoods}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="副书名"
                  name="subtitle"
                  rules={[
                    {
                      validator: (_, value) =>
                        formValidatorWithDefaultPropertyCode(
                          FormItemKey.副书名,
                          value,
                          'string',
                        ),
                    },
                  ]}
                >
                  <Input
                    placeholder="请输入"
                    showCount
                    maxLength={50}
                    allowClear
                    disabled={isViewMode || isDistributionGoods}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="中图分类号"
                  name="chinaCategoryId"
                  rules={[
                    {
                      validator: (_, value) =>
                        formValidatorWithDefaultPropertyCode(
                          FormItemKey.中图分类号,
                          value,
                          'string',
                        ),
                    },
                  ]}
                >
                  <Input
                    placeholder="请输入"
                    showCount
                    maxLength={50}
                    allowClear
                    disabled={isViewMode || isDistributionGoods}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="装帧"
                  name="binding"
                  rules={[
                    {
                      validator: (_, value) =>
                        formValidatorWithDefaultPropertyCode(
                          FormItemKey.装帧,
                          value,
                          'select',
                        ),
                    },
                  ]}
                >
                  <ApiSelect
                    request={bossBookBindingSelectInput}
                    labelInValue
                    placeholder="请选择"
                    disabled={isViewMode || isDistributionGoods}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="是否套装"
                  name="isVolume"
                  rules={[
                    {
                      validator: (_, value) =>
                        formValidatorWithDefaultPropertyCode(
                          FormItemKey.是否套装,
                          value,
                          'number',
                        ),
                    },
                  ]}
                >
                  <Select
                    placeholder="请选择"
                    options={isVolumeOptions}
                    disabled={isViewMode || isDistributionGoods}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Flex>

          {/* 套装明细 */}
          <Condition visible={isVolume === IsVolume.是}>
            <Flex vertical>
              <Typography.Text className={styles.miniTitle}>
                2.套装明细
              </Typography.Text>
              <Row gutter={gutter}>
                <Col span={24}>
                  <Form.Item
                    className="ml-[32px]"
                    labelCol={{ span: 0 }}
                    wrapperCol={{ span: 24 }}
                  >
                    <Flex vertical className="w-full">
                      <Condition
                        visible={!isViewMode ? !isDistributionGoods : false}
                      >
                        <Flex className="mb-xs" vertical={false} gap={8}>
                          <Typography.Link onClick={onAddVolume}>
                            &nbsp;
                            <PlusOutlined />
                            &nbsp;添加行
                          </Typography.Link>
                          <Typography.Link
                            onClick={() => {
                              onDeleteVolume();
                            }}
                          >
                            &nbsp;
                            <DeleteOutlined />
                            &nbsp;删除行
                          </Typography.Link>
                        </Flex>
                      </Condition>
                      <EditableTable
                        id="volumeDetailId"
                        columns={[
                          {
                            title: 'ISBN',
                            key: 'booksIsbn',
                            editable: false,
                            valueType: 'input',
                            width: '50%',
                          },
                          {
                            title: '分册名',
                            key: 'volumeName',
                            valueType: 'input',
                            fieldProps: {
                              maxLength: 50,
                              showCount: true,
                            },
                            width: '50%',
                            editable: !isViewMode || !isDistributionGoods,
                          },
                          // {
                          //   title: '分册号',
                          //   key: 'volumeNo',
                          //   fieldProps: {
                          //     maxLength: 20,
                          //     showCount: true,
                          //   },
                          //   valueType: 'input',
                          //   width: '33%',
                          //   editable: !isViewMode || !isDistributionGoods,
                          // },
                        ]}
                        rowSelection={{
                          type: 'checkbox',
                          selectedRowKeys,
                          onChange: (keys) => {
                            onSelectedRowKeys(keys as string[]);
                          },
                        }}
                        rowKey="id"
                        dataSource={dataSource}
                        handleSave={(_, list) => {
                          onVolumeTableChange?.(list ?? []);
                        }}
                        pagination={false}
                        className={styles.editableTable}
                      />
                    </Flex>
                  </Form.Item>
                </Col>
              </Row>
            </Flex>
          </Condition>

          <Flex vertical className={isShowMore ? '' : '!h-0 overflow-hidden'}>
            {/* 内容规格 */}
            <Flex vertical>
              <Typography.Text className={styles.miniTitle}>
                {2 + (isVolume === IsVolume.是 ? 1 : 0)}.内容规格
              </Typography.Text>
              <Row gutter={gutter}>
                <Col span={6}>
                  <Form.Item
                    label="开本"
                    name="format"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey.开本,
                            value,
                            'string',
                          ),
                      },
                    ]}
                  >
                    <Input
                      placeholder="请输入"
                      showCount
                      maxLength={10}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="页数"
                    name="pageCount"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey.页数,
                            value,
                            'number',
                          ),
                      },
                    ]}
                  >
                    <InputNumber
                      placeholder="请输入"
                      precision={0}
                      min={0}
                      max={maxInputInt}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="字数"
                    name="wordCount"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['字数(千字)'],
                            value,
                            'number',
                          ),
                      },
                    ]}
                  >
                    <InputNumber
                      placeholder="请输入"
                      precision={0}
                      min={0}
                      suffix="千字"
                      max={textMaxInputInt}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="印张"
                    name="printCount"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['印张'],
                            value,
                            'number',
                          ),
                      },
                    ]}
                  >
                    <InputNumber
                      placeholder="请输入"
                      precision={2}
                      min={0}
                      max={maxInputInt}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="语种"
                    name="language"
                    rules={[
                      {
                        validator: (a, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey.语种,
                            value,
                            'string',
                          ),
                      },
                    ]}
                    validateTrigger="onBlur"
                  >
                    <Input
                      placeholder="请输入"
                      showCount
                      maxLength={20}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Flex>
            {/* 版次信息 */}
            <Flex vertical>
              <Typography.Text className={styles.miniTitle}>
                {3 + (isVolume === IsVolume.是 ? 1 : 0)}.版次信息
              </Typography.Text>
              <Row gutter={gutter}>
                <Col span={6}>
                  <Form.Item
                    label="版次"
                    name="edition"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['版次'],
                            value,
                            'number',
                          ),
                      },
                    ]}
                  >
                    <InputNumber
                      placeholder="请输入"
                      precision={0}
                      min={0}
                      max={maxInputInt}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="印刷时间"
                    name="printTime"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['印刷时间'],
                            value,
                            'date',
                          ),
                      },
                    ]}
                  >
                    <DatePicker
                      className={styles.dataPicker}
                      picker="month"
                      allowClear
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="印次"
                    name="impression"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['印次'],
                            value,
                            'number',
                          ),
                      },
                    ]}
                  >
                    <InputNumber
                      placeholder="请输入"
                      precision={0}
                      min={0}
                      max={maxInputInt}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="印刷单位"
                    name="printingCompany"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['印刷单位'],
                            value,
                            'string',
                          ),
                      },
                    ]}
                  >
                    <Input
                      placeholder="请输入"
                      showCount
                      maxLength={50}
                      allowClear
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="发行单位"
                    name="publishingCompany"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['发行单位'],
                            value,
                            'string',
                          ),
                      },
                    ]}
                  >
                    <Input
                      placeholder="请输入"
                      showCount
                      maxLength={50}
                      allowClear
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Flex>

            {/* 用纸规格 */}
            <Flex vertical>
              <Typography.Text className={styles.miniTitle}>
                {4 + (isVolume === IsVolume.是 ? 1 : 0)}.用纸规格
              </Typography.Text>
              <Row gutter={gutter}>
                <Col span={6}>
                  <Form.Item label="用纸规格" className="!mb-0">
                    <Space.Compact className={styles.spaceCompact}>
                      <Form.Item
                        name="paperSpecificationLength"
                        noStyle
                        rules={[
                          {
                            validator: (_, value) =>
                              formValidatorWithDefaultPropertyCode(
                                FormItemKey['用纸规格'],
                                value,
                                'number',
                              ),
                          },
                        ]}
                      >
                        <InputNumber
                          placeholder="请输入长"
                          precision={0}
                          min={0}
                          max={maxInputInt}
                          suffix="mm"
                          disabled={isViewMode || isDistributionGoods}
                        />
                      </Form.Item>
                      <Form.Item
                        name="paperSpecificationWidth"
                        noStyle
                        rules={[
                          {
                            validator: (_, value) =>
                              formValidatorWithDefaultPropertyCode(
                                FormItemKey['用纸规格'],
                                value,
                                'number',
                              ),
                          },
                        ]}
                      >
                        <InputNumber
                          placeholder="请输入宽"
                          precision={0}
                          min={0}
                          suffix="mm"
                          max={maxInputInt}
                          disabled={isViewMode || isDistributionGoods}
                        />
                      </Form.Item>
                    </Space.Compact>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label="成品尺寸" className="!mb-0">
                    <Space.Compact className={styles.spaceCompact}>
                      <Form.Item
                        name="productLength"
                        noStyle
                        rules={[
                          {
                            validator: (_, value) =>
                              formValidatorWithDefaultPropertyCode(
                                FormItemKey['成品尺寸'],
                                value,
                                'number',
                              ),
                          },
                        ]}
                      >
                        <InputNumber
                          placeholder="请输入长"
                          precision={0}
                          min={0}
                          suffix="mm"
                          max={maxInputInt}
                          disabled={isViewMode || isDistributionGoods}
                        />
                      </Form.Item>
                      <Form.Item
                        name="productWidth"
                        noStyle
                        rules={[
                          {
                            validator: (_, value) =>
                              formValidatorWithDefaultPropertyCode(
                                FormItemKey['成品尺寸'],
                                value,
                                'number',
                              ),
                          },
                        ]}
                      >
                        <InputNumber
                          placeholder="请输入宽"
                          precision={0}
                          min={0}
                          suffix="mm"
                          max={maxInputInt}
                          disabled={isViewMode || isDistributionGoods}
                        />
                      </Form.Item>
                      <Form.Item
                        name="productHeight"
                        noStyle
                        rules={[
                          {
                            validator: (_, value) =>
                              formValidatorWithDefaultPropertyCode(
                                FormItemKey['成品尺寸'],
                                value,
                                'number',
                              ),
                          },
                        ]}
                      >
                        <InputNumber
                          placeholder="请输入高"
                          precision={0}
                          min={0}
                          suffix="mm"
                          max={maxInputInt}
                          disabled={isViewMode || isDistributionGoods}
                        />
                      </Form.Item>
                    </Space.Compact>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="用纸类型"
                    name="paperType"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['用纸类型'],
                            value,
                            'select',
                          ),
                      },
                    ]}
                  >
                    <ApiSelect
                      request={bossBookPaperSelectInput}
                      placeholder="请选择"
                      allowClear
                      labelInValue
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    label="重量"
                    name="weight"
                    rules={[
                      {
                        validator: (_, value) => {
                          if (value !== null && value !== undefined) {
                            try {
                              const numberValue = Number(value);
                              if (isNaN(numberValue)) {
                                return Promise.reject(new Error('请输入数字'));
                              }
                              return Promise.resolve();
                            } catch (error) {
                              return Promise.reject(new Error('请输入数字'));
                            }
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      placeholder="请输入"
                      precision={3}
                      min={0}
                      suffix="kg"
                      max={maxInputWeight}
                      disabled={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Flex>

            {/* 内容信息 */}
            <Flex vertical>
              <Typography.Text className={styles.miniTitle}>
                {5 + (isVolume === IsVolume.是 ? 1 : 0)}.内容信息
              </Typography.Text>
              <Row gutter={gutter}>
                <Col span={24}>
                  <Form.Item
                    label="作者介绍"
                    name="authorIntro"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['作者介绍'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="authorIntro"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="内容介绍"
                    name="contentIntro"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['内容介绍'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="contentIntro"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="目录"
                    name="catalog"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['目录'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="catalog"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="编辑推荐"
                    name="editorRecommendation"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['编辑推荐'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="editorRecommendation"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="媒体评论"
                    name="mediaReview"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['媒体评论'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="mediaReview"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="获奖信息"
                    name="awardInfo"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['获奖信息'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="awardInfo"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="价格说明"
                    name="priceDescription"
                    rules={[
                      {
                        validator: (_, value) =>
                          formValidatorWithDefaultPropertyCode(
                            FormItemKey['价格说明'],
                            value,
                            'richText',
                          ),
                      },
                    ]}
                  >
                    <WangEditor
                      height={200}
                      plainTextMaxLength={5000}
                      editorId="priceDescription"
                      autoFocus={false}
                      readOnly={isViewMode || isDistributionGoods}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Flex>
          </Flex>

          <Flex align="center" className={styles.showMore}>
            <Typography.Link onClick={onClickShowMore}>
              {isShowMore ? '收起更多' : '展开更多'}
              <Typography.Link className="ml-xxs">
                {isShowMore ? <UpOutlined /> : <DownOutlined />}
              </Typography.Link>
            </Typography.Link>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => ({
  container: {
    padding: `${token.paddingXS}px ${token.paddingMD}px ${token.paddingMD}px`,
    backgroundColor: token.colorWhite,
  },
  subTitle: {
    padding: `${token.paddingXXS}px ${token.paddingXS}px`,
  },
  miniTitle: {
    padding: `${token.paddingXXS}px 32px`,
  },
  formItemWithoutPadding: {
    marginBottom: 0,
  },
  spaceCompact: {
    width: '100%',
  },
  dataPicker: {
    width: '100%',
  },
  showMore: {
    marginLeft: 32,
  },
  editableTable: {
    width: '100%',
  },
}));
