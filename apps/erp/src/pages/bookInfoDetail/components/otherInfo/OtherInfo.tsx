import type { FormInstance, TreeDataNode } from '@slt/base-ui';
import {
  ApiSelect,
  Col,
  Condition,
  DatePicker,
  DeleteOutlined,
  DownOutlined,
  EditableTable,
  Flex,
  Form,
  Input,
  InputNumber,
  PlusOutlined,
  Row,
  Select,
  Space,
  Typography,
  UpOutlined,
  WangEditor,
} from '@slt/base-ui';
import { GoodsCategoryCascader } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import {
  bossBookBindingSelectInput,
  bossBookPaperSelectInput,
  bossGoodsCategoryQueryTree,
  OfficialGoodsType,
} from '@slt/services';
import {
  FormItemKey,
  formValidatorWithDefaultPropertyCode,
  IsVolume,
  maxInputInt,
  maxInputWeight,
  textMaxInputInt,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import type { Key } from 'react';
import { useCallback, useState } from 'react';
import { gutter } from '../../constants/gutter';
import type { VolumeInfo } from '../../types';
import { isVolumeOptions } from '../../types';

type Props = {
  type: 'add' | 'edit' | 'view';
  form: FormInstance;
  dataSource: VolumeInfo[];
  selectedRowKeys: Key[];
  onVolumeTableChange: (newDataSource: VolumeInfo[]) => void;
  onAddVolume: () => void;
  onDeleteVolume: () => void;
  onSelectedRowKeys: (keys: Key[]) => void;
};

export const OtherInfo = (props: Props) => {
  const {
    type,
    form,
    dataSource,
    selectedRowKeys,
    onVolumeTableChange,
    onAddVolume,
    onDeleteVolume,
    onSelectedRowKeys,
  } = props;

  const disabled = type === 'view';

  const { styles } = useStyles();

  const isVolume = Form.useWatch('isVolume', form);

  const [isShowMore, setIsShowMore] = useState<boolean>(false);

  const {
    data: bookCategoryData,
    reload: bookCategoryDataReload,
    isLoading: bookCategoryDataLoading,
  } = useQuery<Array<TreeDataNode>>(
    bossGoodsCategoryQueryTree({
      goodsTypeId: OfficialGoodsType.图书,
      searchInputTree: true,
      tenantType: 1,
    }),
  );

  const onBookCategoryChange = useCallback(
    (open: boolean) => {
      if (open) {
        bookCategoryDataReload();
      }
    },
    [bookCategoryDataReload],
  );

  const onClickShowMore = useCallback(() => {
    setIsShowMore((prev) => !prev);
  }, []);

  return (
    <Flex vertical id="otherInfo" className={styles.container}>
      <Flex align="center" gap="small">
        <Typography.Title level={4}>其他属性</Typography.Title>
      </Flex>
      <Flex vertical gap={12}>
        {/* 基本信息 */}
        <Flex vertical>
          <Typography.Text className={styles.subTitle}>
            基本信息
          </Typography.Text>
          <Row gutter={gutter}>
            <Col span={6}>
              <Form.Item
                label="图书类目"
                name="bookCategory"
                rules={[
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.图书类目,
                        value?.key,
                        'string',
                      ),
                  },
                ]}
              >
                <GoodsCategoryCascader disabled={disabled} />
              </Form.Item>
            </Col>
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
                  disabled={disabled}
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
                  disabled={disabled}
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
                  disabled={disabled}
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
                  placeholder="请选择"
                  labelInValue
                  disabled={disabled}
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
                  defaultValue={IsVolume.否}
                  disabled={disabled}
                />
              </Form.Item>
            </Col>
          </Row>
        </Flex>

        {/* 套装明细 */}
        <Condition visible={isVolume === IsVolume.是}>
          <Flex vertical>
            <Typography.Text className={styles.subTitle}>
              套装明细
            </Typography.Text>
            <Row gutter={gutter}>
              <Col span={24}>
                <Form.Item label=" ">
                  <Flex vertical>
                    <Condition visible={!disabled}>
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
                          editable: !disabled,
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
                        //   editable: !disabled,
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

        {/* 内容规格 */}
        <Flex vertical>
          <Typography.Text className={styles.subTitle}>
            内容规格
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
                  disabled={disabled}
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
                  className={styles.inputNumber}
                  placeholder="请输入"
                  precision={0}
                  min={0}
                  max={maxInputInt}
                  disabled={disabled}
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
                  className={styles.inputNumber}
                  placeholder="请输入"
                  precision={0}
                  min={0}
                  max={textMaxInputInt}
                  suffix="千字"
                  disabled={disabled}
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
                  className={styles.inputNumber}
                  placeholder="请输入"
                  precision={2}
                  min={0}
                  max={maxInputInt}
                  disabled={disabled}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="语种"
                name="language"
                rules={[
                  {
                    validator: (_, value) =>
                      formValidatorWithDefaultPropertyCode(
                        FormItemKey.语种,
                        value,
                        'string',
                      ),
                  },
                ]}
              >
                <Input
                  placeholder="请输入"
                  showCount
                  maxLength={20}
                  disabled={disabled}
                />
              </Form.Item>
            </Col>
          </Row>
        </Flex>

        <Flex vertical className={isShowMore ? '' : '!h-0 overflow-hidden'}>
          {/* 版次信息 */}
          <Flex vertical>
            <Typography.Text className={styles.subTitle}>
              版次信息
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
                    className={styles.inputNumber}
                    placeholder="请输入"
                    precision={0}
                    min={0}
                    max={maxInputInt}
                    disabled={disabled}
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
                    disabled={disabled}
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
                    className={styles.inputNumber}
                    placeholder="请输入"
                    precision={0}
                    min={0}
                    max={maxInputInt}
                    disabled={disabled}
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
                    disabled={disabled}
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
                    disabled={disabled}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Flex>

          {/* 用纸规格 */}
          <Flex vertical>
            <Typography.Text className={styles.subTitle}>
              用纸规格
            </Typography.Text>
            <Row gutter={gutter}>
              <Col span={6}>
                <Form.Item label="用纸规格">
                  <Space.Compact className={styles.spaceCompact}>
                    <Form.Item
                      name="paperSpecificationLength"
                      className={styles.inputNumber}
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
                        className={styles.inputNumber}
                        precision={0}
                        min={0}
                        suffix="mm"
                        max={maxInputInt}
                        disabled={disabled}
                      />
                    </Form.Item>
                    <Form.Item
                      name="paperSpecificationWidth"
                      className={styles.inputNumber}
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
                        className={styles.inputNumber}
                        precision={0}
                        min={0}
                        suffix="mm"
                        max={maxInputInt}
                        disabled={disabled}
                      />
                    </Form.Item>
                  </Space.Compact>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="成品尺寸">
                  <Space.Compact className={styles.spaceCompact}>
                    <Form.Item
                      name="productLength"
                      className={styles.inputNumber}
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
                        className={styles.inputNumber}
                        precision={0}
                        min={0}
                        suffix="mm"
                        max={maxInputInt}
                        disabled={disabled}
                      />
                    </Form.Item>
                    <Form.Item
                      name="productWidth"
                      className={styles.inputNumber}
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
                        className={styles.inputNumber}
                        precision={0}
                        min={0}
                        suffix="mm"
                        max={maxInputInt}
                        disabled={disabled}
                      />
                    </Form.Item>
                    <Form.Item
                      name="productHeight"
                      className={styles.inputNumber}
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
                        className={styles.inputNumber}
                        precision={0}
                        min={0}
                        suffix="mm"
                        max={maxInputInt}
                        disabled={disabled}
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
                    disabled={disabled}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label="重量"
                  name="weight"
                  rules={[
                    {
                      validator: (_, value) =>
                        formValidatorWithDefaultPropertyCode(
                          FormItemKey['重量(kg)'],
                          value,
                          'number',
                        ),
                    },
                  ]}
                >
                  <InputNumber
                    className={styles.inputNumber}
                    placeholder="请输入"
                    precision={3}
                    max={maxInputWeight}
                    min={0}
                    suffix="kg"
                    disabled={disabled}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Flex>

          {/* 内容信息 */}
          <Flex vertical>
            <Typography.Text className={styles.subTitle}>
              内容信息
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
                    readOnly={disabled}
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
                    readOnly={disabled}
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
                    readOnly={disabled}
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
                    readOnly={disabled}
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
                    readOnly={disabled}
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
                    readOnly={disabled}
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
                    readOnly={disabled}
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
  formItemWithoutPadding: {
    marginBottom: 0,
  },
  spaceCompact: {
    width: '100%',
  },
  inputNumber: {
    width: '100%',
  },
  dataPicker: {
    width: '100%',
  },
  showMore: {},
  editableTable: {
    width: '100%',
  },
}));
