import {
  Button,
  Empty,
  Flex,
  Form,
  Image,
  Input,
  Modal,
  msgError,
  Radio,
  Space,
  Tabs,
  Typography,
  SearchOutlined,
  PlusOutlined,
  type DatePickerProps,
  type TabsProps,
  RangePicker,
  Condition,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  type BasicItemDownloadParams,
  basicItemSelectInput,
  basicQueryAuthorizeUrl,
  basicQueryShopList,
  type QueryShopListDTO,
} from '@slt/services';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { ProgressModal } from './ProgressModal';
import type { BizTableRef } from '@slt/biz-ui';
import useStyles from '../styles';
import { getDownloadRules, TimeTypeEnum, WxTimeTypeEnum } from '../utils';
import { defaultDateFormat } from '@slt/base-utils';
import { TaskManagementType } from '@slt/utils';
import { PlatformTypeEnum } from '@slt/utils';
import { ShopAuthStatus } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useDownloadNotice } from './useDownloadNotice';
import { useAsyncPolling } from '@/hooks/useCreatePolling';

export enum DownloadType {
  TIME = 'time',
  LINK = 'link',
  ID = 'id',
}

const MAX_LINK_COUNT = 200;
const linkPlaceholder = `输入线上商品链接（最多${MAX_LINK_COUNT}），如https://detail.tmall.com/item.htm?spm=a21n57.sem.item.2.575939033xG95V&priceTld=213e37f917291660611317744ee684&utparam=%7B%22aplus_abtest%22%3A%22601b63fe7867f8831104ef9d84de2614%22%7D&id=7196390152438xxc=adztc
多个链接回车换行`;
const notSupportLinkPlaceholder = `不支持链接下载`;

const MAX_ID_COUNT = 200;
const idPlaceholder = `输入店铺商品的ID（最多${MAX_ID_COUNT}），如：
11111111
22222222
多个ID回车换行`;

const items: TabsProps['items'] = [
  {
    key: DownloadType.TIME,
    label: '按时间下载',
  },
  {
    key: DownloadType.LINK,
    label: '按链接下载',
  },
  {
    key: DownloadType.ID,
    label: '按ID下载',
  },
];

const getYearMonth = (date: Dayjs) => date.year() * 12 + date.month();

interface Props {
  trigger: JSX.Element;
  generateLocalItem: number;
  tableRef: RefObject<BizTableRef<any>>;

  title?: string;
}

export const DownloadStoreGoods = (props: Props) => {
  const { trigger, generateLocalItem, tableRef, title } = props;
  const [activeTab, setActiveTab] = useState<DownloadType>(DownloadType.TIME);
  const [linkList, setLinkList] = useState<string[]>([]);
  const [idList, setIdList] = useState<string[]>([]);
  const [selectedShop, setSelectedShop] = useState<string>('');
  const [searchKey, setSearchKey] = useState('');
  const [shopList, setShopList] = useState<QueryShopListDTO[]>([]);
  const [open, setOpen] = useState(false);
  const [processKey, setProcessKey] = useState('');
  /**
   *视频号小店商品类型
   */
  const [wxGoodsType, setWxGoodsType] = useState(WxTimeTypeEnum.售卖商品);

  const { startDownload } = useDownloadNotice();

  const [form] = Form.useForm<{
    timeType?: TimeTypeEnum | WxTimeTypeEnum;
    downTime?: [Dayjs, Dayjs];
    downItemType?: number;
  }>();

  const selectedShopData = useMemo(() => {
    return shopList.find((item) => item.id === selectedShop);
  }, [selectedShop, shopList]);

  const { styles } = useStyles();
  const { openTab } = useOpenTab();
  const { handleCreatePolling } = useAsyncPolling();

  const debounceTimerRef = useRef<number>();

  const { mutate: searchShops } = useMutation(basicQueryShopList);

  const handleSearchShops = useCallback(
    async (shopName?: string) => {
      const res = await searchShops({
        extStatus: ShopAuthStatus.Authorized,
        page: 1,
        pageSize: 999,
        shopName: shopName?.trim() || undefined,
      });
      if (res.success && res.data) {
        setShopList(res?.data.list);
      }
    },
    [searchShops],
  );

  const debouncedSearch = useCallback(
    (shopName: string) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        handleSearchShops(shopName);
      }, 300);
    },
    [handleSearchShops],
  );

  useEffect(() => {
    debouncedSearch(searchKey);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchKey, debouncedSearch]);

  useEffect(() => {
    void handleSearchShops();
  }, [handleSearchShops]);

  const { defaultTimeType, timeTypeOptions, limitDays, list } = useMemo(() => {
    return getDownloadRules(selectedShopData?.platformType || -1);
  }, [selectedShopData]);

  const disabled7DaysDate: DatePickerProps['disabledDate'] = (
    current,
    { from, type },
  ) => {
    if (from) {
      const minDate = from.add(-(limitDays - 1), 'days');
      const maxDate = from.add(limitDays - 1, 'days');

      switch (type) {
        case 'year':
          return (
            current.year() < minDate.year() || current.year() > maxDate.year()
          );

        case 'month':
          return (
            getYearMonth(current) < getYearMonth(minDate) ||
            getYearMonth(current) > getYearMonth(maxDate)
          );

        default:
          return Math.abs(current.diff(from, 'days')) >= limitDays;
      }
    }

    return false;
  };

  useEffect(() => {
    if (list?.length) {
      form.resetFields();
    }
  }, [list, form]);

  const renderTimeArea = (
    <Form layout="vertical" enableUnsavedWarning={false} form={form}>
      {/* 下载商品范围 */}
      <Form.Item
        required
        label="下载商品范围"
        name="timeType"
        initialValue={defaultTimeType}
      >
        <Radio.Group>
          <Flex>
            {timeTypeOptions.map((option) => (
              <Radio key={option.value} value={option.value}>
                {option.label}
              </Radio>
            ))}
          </Flex>
        </Radio.Group>
      </Form.Item>

      <Form.Item noStyle shouldUpdate>
        {({ getFieldValue }) => {
          const timeType = getFieldValue('timeType') as TimeTypeEnum;
          const showTimeRange =
            timeType !== TimeTypeEnum.ALL_GOODS &&
            selectedShopData?.platformType !== PlatformTypeEnum.视频号小店;

          return showTimeRange ? (
            <Form.Item
              required
              label="时间范围"
              name="downTime"
              initialValue={[dayjs().startOf('day'), dayjs().endOf('day')]}
            >
              <RangePicker
                minDate={dayjs('1990')}
                showTime
                allowClear={false}
                disabledDate={limitDays ? disabled7DaysDate : undefined}
              />
            </Form.Item>
          ) : null;
        }}
      </Form.Item>

      {/* 商品状态 */}
      <Form.Item
        required
        label="商品状态"
        name="downItemType"
        initialValue={list?.[0]?.value ?? 1}
      >
        <Radio.Group>
          <Space direction="vertical">
            {list.map((item) => (
              <Radio key={item.value} value={item.value}>
                {item.label}
              </Radio>
            ))}
          </Space>
        </Radio.Group>
      </Form.Item>
    </Form>
  );

  const renderLinkArea = (
    <Input.TextArea
      className="!h-full !resize-none"
      placeholder={
        selectedShopData?.platformType &&
        [PlatformTypeEnum.小红书, PlatformTypeEnum.有赞].includes(
          selectedShopData?.platformType,
        )
          ? `${PlatformTypeEnum[selectedShopData?.platformType]}${notSupportLinkPlaceholder}`
          : linkPlaceholder
      }
      value={linkList.join('\n')}
      onChange={(e) => setLinkList(e.target.value.split('\n'))}
      disabled={
        selectedShopData?.platformType
          ? [PlatformTypeEnum.小红书, PlatformTypeEnum.有赞].includes(
              selectedShopData?.platformType,
            )
          : false
      }
    />
  );

  const isWxShopPlatform = useMemo(() => {
    return selectedShopData?.platformType === PlatformTypeEnum.视频号小店;
  }, [selectedShopData]);

  const renderIdArea = (
    <Flex vertical className="w-full" gap={20}>
      <Condition visible={isWxShopPlatform}>
        <Flex gap={12}>
          <Typography.Text>商品类型</Typography.Text>
          <Radio.Group
            value={wxGoodsType}
            onChange={(e) => {
              setWxGoodsType(e.target.value);
            }}
          >
            <Flex>
              {timeTypeOptions.map((option) => (
                <Radio key={option.value} value={option.value}>
                  {option.label}
                </Radio>
              ))}
            </Flex>
          </Radio.Group>
        </Flex>
      </Condition>
      <Input.TextArea
        className="!h-full !resize-none"
        placeholder={idPlaceholder}
        value={idList.join('\n')}
        onChange={(e) => setIdList(e.target.value.split('\n'))}
      />
    </Flex>
  );

  const handleTabChange = (key: string) => {
    setActiveTab(key as DownloadType);

    setLinkList([]);
    setIdList([]);
    form.resetFields();
  };

  const handleAddShop = () => {
    openTab(routerMap.shopManagement.route);
  };

  const { mutate: download } = useMutation(basicItemSelectInput(true));
  const { mutate: queryAuthorizeUrl } = useMutation(basicQueryAuthorizeUrl);

  const getAuthorizeUrl = async (id: string) => {
    if (id) {
      const { data } = await queryAuthorizeUrl(id);
      if (data) {
        window.open(data, '_blank');
      }
    }
  };

  const handleDownload = async (cb: () => void) => {
    if (!selectedShop) {
      msgError('请选择店铺');
      return;
    }

    const params: BasicItemDownloadParams = {
      shopId: selectedShop,
      generateLocalItem,
    };
    let taskCode = TaskManagementType.按时间下载店铺商品;

    switch (activeTab) {
      case DownloadType.TIME: {
        try {
          const values = await form.validateFields();

          if (values.timeType !== TimeTypeEnum.ALL_GOODS) {
            params.downTimeStart = values?.downTime?.[0]?.format(
              defaultDateFormat.time,
            );
            params.downTimeEnd = values?.downTime?.[1]?.format(
              defaultDateFormat.time,
            );
          }

          params.downItemType = values.downItemType;
          if (isWxShopPlatform) {
            params.gift = values.timeType === WxTimeTypeEnum['非卖品（赠品）'];
          }

          if (
            values.timeType !== TimeTypeEnum.ALL_GOODS &&
            selectedShopData?.platformType !== PlatformTypeEnum.视频号小店
          ) {
            params.downLoadTimeType = values.timeType;
          }

          taskCode = generateLocalItem
            ? TaskManagementType.按时间下载并生成本地商品
            : TaskManagementType.按时间下载店铺商品;
        } catch (error) {
          console.warn(error);
        }

        break;
      }
      case DownloadType.LINK: {
        if (!linkList.length) {
          msgError('请输入链接');
          return;
        }

        // 校验链接格式
        const linkRegex = /^https?:\/\/.+/;
        if (!linkList.every((link) => linkRegex.test(link))) {
          msgError('链接格式不正确');
          return;
        }

        params.downItemType = 4;
        params.downloadUrl = linkList;
        taskCode = generateLocalItem
          ? TaskManagementType.按链接下载并生成本地商品
          : TaskManagementType.按链接下载店铺商品;

        break;
      }
      case DownloadType.ID: {
        if (!idList.length) {
          msgError('请输入ID');
          return;
        }

        params.downItemType = 4;
        if (isWxShopPlatform) {
          params.gift = wxGoodsType === WxTimeTypeEnum['非卖品（赠品）'];
        }

        params.platformItemIdList = idList;

        taskCode = generateLocalItem
          ? TaskManagementType.按商品ID下载并生成本地商品
          : TaskManagementType.按商品ID下载店铺商品;
        break;
      }
    }

    void handleCreatePolling({
      taskCode,
      condition: params,
      isOpenStart: true,
    });
    cb();
  };

  const handleBeforeTrigger = () => {
    setActiveTab(DownloadType.TIME);
    setLinkList([]);
    setIdList([]);
    setSelectedShop('');
    setProcessKey('');
    setSearchKey('');

    // 重新加载所有店铺
    void handleSearchShops();

    form.resetFields();

    return true;
  };

  return (
    <>
      <Modal
        type="edit"
        title={title ?? '下载店铺商品'}
        size="l"
        trigger={trigger}
        okText="开始下载"
        className={styles.downloadModal}
        onOk={handleDownload}
        onBeforeTrigger={handleBeforeTrigger}
      >
        <Flex gap={16}>
          <Flex
            vertical
            flex={1}
            className="rounded-sm border-r border-border-secondary"
            style={{ minWidth: 0 }}
          >
            <Flex vertical gap={8} className="bg-white px-sm pb-xs pt-xs">
              <Flex justify="space-between" align="center">
                <Typography.Text strong>选择店铺</Typography.Text>
                <Button
                  type="link"
                  onClick={handleAddShop}
                  className="gap-[4px] !p-0"
                >
                  <PlusOutlined />
                  新增店铺
                </Button>
              </Flex>
              <Input
                placeholder="输入店铺名称搜索"
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
                prefix={
                  <span className="text-text-tertiary">
                    <SearchOutlined />
                  </span>
                }
              />
            </Flex>
            <Flex className="mb-xs max-h-[320px] min-h-[150px] flex-1 overflow-y-auto bg-white px-sm pb-sm pt-xs">
              {shopList.length ? (
                <Radio.Group
                  value={selectedShop}
                  onChange={(e) => {
                    setSelectedShop(e.target.value);
                    setLinkList([]);
                    setIdList([]);
                  }}
                  className="w-full"
                >
                  <Space
                    direction="vertical"
                    className={`w-full overflow-x-hidden ${styles.shopListRadio}`}
                  >
                    {shopList.map((item) => (
                      <Radio
                        key={item.id}
                        value={item.id}
                        className="w-full max-w-full"
                      >
                        <Flex
                          gap={8}
                          align="center"
                          style={{ minWidth: 0, overflow: 'hidden' }}
                        >
                          <Image
                            src={item.platformLogoUrl}
                            className="!h-md !w-md flex-shrink-0 rounded-full"
                            preview={false}
                          />
                          <Typography.Text
                            ellipsis={{ tooltip: { title: item.shopName } }}
                            className="flex-1"
                            style={{ minWidth: 0 }}
                          >
                            {item.shopName}
                          </Typography.Text>
                        </Flex>
                      </Radio>
                    ))}
                  </Space>
                </Radio.Group>
              ) : (
                <Flex justify="center" align="center" className="h-full w-full">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={searchKey ? '未找到匹配的店铺' : '暂无店铺'}
                  />
                </Flex>
              )}
            </Flex>
          </Flex>
          <Flex vertical flex={3} className="rounded-sm px-sm py-xs">
            <Tabs
              items={items}
              activeKey={activeTab}
              onChange={handleTabChange}
              className="mb-xs"
            />
            <Flex className="flex-1">
              {activeTab === DownloadType.TIME ? renderTimeArea : null}
              {activeTab === DownloadType.LINK ? renderLinkArea : null}
              {activeTab === DownloadType.ID ? renderIdArea : null}
            </Flex>
          </Flex>
        </Flex>
      </Modal>
      {processKey ? (
        <ProgressModal
          title="正在下载"
          finishTile="下载完成"
          totalText="下载"
          processKey={processKey}
          tableRef={tableRef}
          showGoodsBtn={Boolean(generateLocalItem)}
          open={open}
          close={() => setOpen(false)}
        />
      ) : null}
    </>
  );
};
