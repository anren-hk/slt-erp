import { useShopList } from '@/hooks/useShopList';
import {
  Checkbox,
  Col,
  Condition,
  Empty,
  Flex,
  Form,
  FullSpin,
  Image,
  message,
  Modal,
  Partition,
  PlusOutlined,
  Popover,
  Radio,
  ReloadOutlined,
  Row,
  Space,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import { defaultAllTablePagination } from '@slt/base-utils';
import { techSupportContactInfo } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import { basicQueryShopList, type QueryShopListDTO } from '@slt/services';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { AddShopModal } from '../../addShopModal/AddShopModal';
import { BasicShopType, ShopAuthStatus } from '../../addShopModal/constants';
import { PlatformRadioGroup } from '../../platformRadioGroup/PlatformRadioGroup';
import { usePlatformRolloutModalContext } from '../contexts';
import {
  DuplicateProducts,
  duplicateProductsOptions,
  maxSelectShopCount,
} from './constants';
import styles from './styles.module.less';
import type { FormValues } from '@/pages/distributionPrice/types';

type Props = {
  maskArea: ModalProps['maskArea'];
  onOk: () => Promise<void>;
  onCancel?: () => void;
};

export type SelectPlatformModalRef = {
  showModal: () => void;
  closeModal: () => void;
};

/**
 * @description 铺货 - 选择平台和店铺
 * @author anye
 * @date 2025-01-09
 */
export const SelectPlatformModal = forwardRef<SelectPlatformModalRef, Props>(
  (props, ref) => {
    const { maskArea, onOk, onCancel } = props;
    const [duplicateProductsFormForm] = Form.useForm<FormValues>();

    const [modalOpen, setModalOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);

    const [duplicateProductsVisible, setDuplicateProductsVisible] =
      useState(false);

    const {
      supportedPlatforms,
      selectedPlatform,
      setSelectedPlatform,
      selectedShops,
      setSelectedShops,
      duplicateProductsValue,
      setDuplicateProductsValue,
      isUpdateRollout,
    } = usePlatformRolloutModalContext();
    const { shopTypeList } = useShopList();

    const {
      data: platformShops,
      isLoading: platformShopsLoading,
      reload: reloadPlatformShops,
    } = useQuery(
      basicQueryShopList({
        page: defaultAllTablePagination.currentPage,
        pageSize: defaultAllTablePagination.pageSize,
        platformType: Number(selectedPlatform?.key),
        extStatus: ShopAuthStatus.Authorized,
      }),
      { queryOptions: { enabled: !!selectedPlatform } },
    );

    const modalTitle = useMemo(() => {
      return isUpdateRollout ? '更新铺货' : '铺货至店铺';
    }, [isUpdateRollout]);

    const selectedShopIds = useMemo((): Array<string> => {
      return selectedShops.map((r) => r.id);
    }, [selectedShops]);

    const selectedShopIndeterminate = useMemo(() => {
      if (!platformShops?.list.length) {
        return false;
      }

      return (
        !!selectedShops.length &&
        selectedShops.length < platformShops.list.length
      );
    }, [platformShops?.list.length, selectedShops.length]);

    const selectedAllShops = useMemo(() => {
      if (!platformShops?.list.length) {
        return false;
      }

      return selectedShops.length === platformShops.list.length;
    }, [platformShops?.list.length, selectedShops.length]);

    const showModal = useCallback(() => {
      setModalOpen(true);
    }, []);

    const restDuplicateProducts = useCallback(() => {
      setDuplicateProductsVisible(false);
      setDuplicateProductsValue(DuplicateProducts['跳过重复商品']);
    }, [setDuplicateProductsValue]);

    const closeModal = useCallback(() => {
      setModalOpen(false);
      setSelectedShops([]);
      setSelectedPlatform(undefined);
      setConfirmLoading(false);
      restDuplicateProducts();
    }, [restDuplicateProducts, setSelectedPlatform, setSelectedShops]);

    const onModalCancel = useCallback(() => {
      onCancel?.();
      closeModal();
    }, [closeModal, onCancel]);

    const handleSelectedPlatform = useCallback(
      (key: string) => {
        const selectedItem = supportedPlatforms?.find((r) => r.key === key);

        if (selectedItem) {
          setSelectedPlatform(selectedItem);
          setSelectedShops([]);

          restDuplicateProducts();
        }
      },
      [
        supportedPlatforms,
        setSelectedPlatform,
        setSelectedShops,
        restDuplicateProducts,
      ],
    );

    const onSelectShop = useCallback(
      (item: QueryShopListDTO, checked: boolean) => {
        if (checked) {
          const exists = !!selectedShops.find((r) => r.id === item.id);
          if (!exists) {
            setSelectedShops([...selectedShops, item]);
          }

          setDuplicateProductsVisible(true);
        } else {
          setSelectedShops(selectedShops.filter((r) => r.id !== item.id));
        }
      },
      [selectedShops, setSelectedShops],
    );

    const onClickSelectAll = useCallback(
      (checked: boolean) => {
        if (!platformShops?.list.length) {
          return false;
        }

        if (checked) {
          setSelectedShops(platformShops.list);
          setDuplicateProductsVisible(true);
        } else {
          setSelectedShops([]);
        }
      },
      [platformShops?.list, setSelectedShops],
    );

    const onClickReload = useCallback(() => {
      setSelectedShops([]);
      reloadPlatformShops();
    }, [reloadPlatformShops, setSelectedShops]);

    const onModalOk = useCallback(async () => {
      if (!selectedPlatform) {
        message.info('请选择铺货平台');
        return;
      }

      if (!selectedShopIds.length) {
        message.info('请选择铺货店铺');
        return;
      }

      if (selectedShopIds.length > maxSelectShopCount) {
        message.info(`最多只能选择${maxSelectShopCount}个店铺`);
        return;
      }

      setConfirmLoading(true);
      await onOk();
      setConfirmLoading(false);
    }, [onOk, selectedPlatform, selectedShopIds.length]);

    useImperativeHandle(ref, () => ({ showModal, closeModal }));

    return (
      <Modal
        title={modalTitle}
        open={modalOpen}
        type="edit"
        size="l"
        maskArea={maskArea}
        destroyOnClose
        confirmLoading={confirmLoading}
        okText="下一步"
        onOk={onModalOk}
        onCancel={onModalCancel}
      >
        <div className="max-h-[450px]">
          <Partition title="选择平台">
            <PlatformRadioGroup
              platformOptions={supportedPlatforms}
              value={selectedPlatform?.key}
              onSelect={handleSelectedPlatform}
            />
          </Partition>

          <Condition visible={!!selectedPlatform}>
            <Partition
              title="选择已授权店铺"
              extraNode={
                <Flex
                  vertical={false}
                  align="center"
                  justify="space-between"
                  flex={1}
                >
                  <Space size={16}>
                    <AddShopModal
                      trigger={(onClick) => {
                        return (
                          <Typography.Link onClick={onClick}>
                            <PlusOutlined />
                            &nbsp;新增店铺
                          </Typography.Link>
                        );
                      }}
                      basicShopType={BasicShopType.SimpleShop}
                      shopTypeList={shopTypeList}
                      onReload={onClickReload}
                    />

                    <Typography.Link onClick={onClickReload}>
                      <ReloadOutlined />
                      &nbsp;刷新
                    </Typography.Link>
                  </Space>

                  <Popover
                    content={
                      <Flex className="w-[160px]" vertical align="center">
                        <Image
                          src={techSupportContactInfo['技术支持'].qrCode}
                          width={150}
                          height={150}
                        />

                        <Typography.Text className="mt-base text-base">
                          电话: {techSupportContactInfo['技术支持'].tel}
                        </Typography.Text>

                        <Typography.Text
                          className="text-center"
                          type="secondary"
                        >
                          您在使用书链通的过程中遇到任何问题，可第一时间联系我们
                        </Typography.Text>
                      </Flex>
                    }
                    trigger="click"
                  >
                    <Typography.Text type="secondary">
                      添加店铺遇到问题？
                      <Typography.Link>联系我们</Typography.Link>
                    </Typography.Text>
                  </Popover>
                </Flex>
              }
            >
              {platformShops?.list.length ? (
                <Flex className="relative" vertical gap={8}>
                  <Checkbox
                    className="select-none self-start"
                    indeterminate={selectedShopIndeterminate}
                    checked={selectedAllShops}
                    onChange={(e) => {
                      onClickSelectAll(e.target.checked);
                    }}
                  >
                    <Typography.Text>全选</Typography.Text>
                    <Typography.Text className="ml-xs text-text-secondary">
                      已选
                      <Typography.Text className="text-primary">
                        &nbsp;{selectedShopIds.length}&nbsp;
                      </Typography.Text>
                      家店铺
                      <Typography.Text className="text-description">
                        （最多选择&nbsp;{maxSelectShopCount}&nbsp;家）
                      </Typography.Text>
                    </Typography.Text>
                  </Checkbox>

                  <Checkbox.Group value={selectedShopIds}>
                    <Row>
                      {platformShops?.list.map((r) => {
                        return (
                          <Col key={r.id} span={8}>
                            <Checkbox
                              className={styles.platformCheckbox}
                              key={r.id}
                              value={r.id}
                              onChange={(e) => {
                                onSelectShop(r, e.target.checked);
                              }}
                            >
                              <Typography.Text ellipsis={{ tooltip: true }}>
                                {r.shopName}
                              </Typography.Text>
                            </Checkbox>
                          </Col>
                        );
                      })}
                    </Row>
                  </Checkbox.Group>

                  <FullSpin spinning={platformShopsLoading} />
                </Flex>
              ) : (
                <Empty
                  className="w-full"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="暂无授权店铺，请先添加店铺吧"
                />
              )}
            </Partition>
          </Condition>

          <Condition visible={!isUpdateRollout}>
            <Partition title="">
              <Radio.Group
                value={duplicateProductsValue}
                onChange={(e) => {
                  setDuplicateProductsValue(e.target.value);
                }}
                options={duplicateProductsOptions}
              />
            </Partition>
          </Condition>
        </div>
      </Modal>
    );
  },
);
