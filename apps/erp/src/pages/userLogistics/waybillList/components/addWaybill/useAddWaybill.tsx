import { ShopAuthStatus } from '@/components/biz';
import { Form, msgSuccess, Space, Tag } from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import type {
  ProductTypeVO,
  QueryShopListDTO,
  WarehouseItemDTO,
  WaybillCodeVO,
} from '@slt/services';
import {
  basicQueryShopList,
  basicWarehouseSelectList,
  tmsAddUserLogisticsWaybill,
  tmsDefinedTemplateSelectList,
  tmsEditUserLogisticsWaybill,
  tmsQueryUserLogisticsWaybillDetail,
  tmsQueryWayBillList,
  tmsStandardTemplateSelectList,
} from '@slt/services';
import { useCallback, useMemo, useState } from 'react';
import { configListName, NetSiteConfig } from '../../../constants';
import type { AddWaybillProps, LogisticsInfo } from '../../../types';
import { handleFormatEchoParams, handleFormatSendParams } from '../../../utils';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

export const useAddWaybill = (props: AddWaybillProps) => {
  const { userLogisticsId, id, logisticsResourceNo, onReload } = props;
  const [visible, setVisible] = useState(false);
  const [netSiteType, setNetSiteType] = useState<string>(
    NetSiteConfig.ByWarehouse,
  );
  /**物流信息 */
  const [logisticsInfo, setLogisticsInfo] = useState<LogisticsInfo | null>(
    null,
  );
  /**面单渠道 */
  const [waybillChannelList, setWaybillChannelList] = useState<WaybillCodeVO[]>(
    [],
  );
  /**产品类型 */
  const [productTypeList, setProductTypeList] = useState<
    ProductTypeVO[] | null
  >([]);
  /**面单渠道code */
  const [waybillChannelCode, setWaybillChannelCode] = useState<string | null>(
    null,
  );
  /**仓库列表 */
  const [warehouseList, setWarehouseList] = useState<WarehouseItemDTO[]>([]);
  /**平台已授权店铺列表 */
  const [authShopList, setAuthShopList] = useState<QueryShopListDTO[]>([]);

  const [form] = Form.useForm<any>();

  const { mutate: queryWayBillList } = useMutation(tmsQueryWayBillList);

  const { mutate: addUserLogisticsWaybill } = useMutation(
    tmsAddUserLogisticsWaybill,
  );

  const { mutate: editUserLogisticsWaybill } = useMutation(
    tmsEditUserLogisticsWaybill,
  );

  const { mutate: queryUserLogisticsWaybillDetail } = useMutation(
    tmsQueryUserLogisticsWaybillDetail,
  );

  const { mutate: queryWarehouseSelectList } = useMutation(
    basicWarehouseSelectList,
  );
  const { mutate: queryShopList } = useMutation(basicQueryShopList);

  const { data: standardTemplateList, reload: reloadStandardTemplateList } =
    useQuery(
      tmsStandardTemplateSelectList({
        currentPage: 1,
        pageSize: 200,
        waybillChannelCode: waybillChannelCode || '',
        logisticsResourceNo: logisticsResourceNo || '',
      }),
      {
        queryOptions: {
          enabled: !!waybillChannelCode && !!logisticsResourceNo,
        },
      },
    );

  const {
    data: userDefinedTemplateList,
    reload: reloadUserDefinedTemplateList,
  } = useQuery(
    tmsDefinedTemplateSelectList({
      currentPage: 1,
      pageSize: 200,
      waybillChannelCode: waybillChannelCode || '',
    }),
    {
      queryOptions: {
        enabled: !!waybillChannelCode && !!logisticsResourceNo,
      },
    },
  );

  const { data: allShopData } = useQuery(
    basicQueryShopList({
      page: 1,
      pageSize: 200,
      shopTypes: [1, 2, 4],
    }),
    {
      queryOptions: {
        enabled: visible,
      },
    },
  );

  const configListValue = Form.useWatch(configListName, form);
  const { openTab } = useOpenTab();

  /**仓库列表 */
  const getWarehouseList = useCallback(async () => {
    const res = await queryWarehouseSelectList({
      page: 1,
      pageSize: 200,
    });
    if (res.success && res.data) {
      setWarehouseList(res.data);
    }
  }, [queryWarehouseSelectList]);

  /**店铺列表 */
  const getShopList = useCallback(
    async (platformTypes?: number[]) => {
      const res = await queryShopList({
        page: 1,
        pageSize: 200,
        platformTypes,
        extStatus: ShopAuthStatus.Authorized,
      });
      if (res.success && res.data) {
        const { list = [] } = res.data;
        setAuthShopList(list);
      }
    },
    [queryShopList],
  );

  const getUserLogisticsWayBillDetail = useCallback(
    async (id: string, waybillCodeList: WaybillCodeVO[]) => {
      const res = await queryUserLogisticsWaybillDetail(id);
      if (res.success && res.data) {
        const {
          netSiteType,
          waybillNetSiteList,
          channelNo,
          standardTemplateName,
          standardTemplateId,
          userDefinedTemplateName,
          userDefinedTemplateId,
          ...rest
        } = res.data || {};

        const configList = handleFormatEchoParams(waybillNetSiteList);
        const params = {
          channelNo,
          ...rest,
          configList,
          userDefinedTemplateInfo: {
            label: userDefinedTemplateName,
            value: userDefinedTemplateId,
          },
          standardTemplateInfo: {
            label: standardTemplateName,
            value: standardTemplateId,
          },
        };

        const result = waybillCodeList?.find(
          (item) => item.waybillChannelCode === channelNo,
        );
        getShopList(result?.platformTypeList);
        setProductTypeList(result?.productTypeVOList || []);
        setNetSiteType(netSiteType + '');
        setWaybillChannelCode(channelNo);
        form.setFieldsValue(params);
      }
    },
    [form, getShopList, queryUserLogisticsWaybillDetail],
  );

  const getWayBillChannelInfo = useCallback(
    async (logisticsResourceNo: string) => {
      const res = await queryWayBillList(logisticsResourceNo);
      if (res.success && res.data) {
        const {
          logisticsName,
          logisticsCode,
          logisticsLogoUrl,
          waybillCodeVOList,
        } = res.data || {};
        setLogisticsInfo({
          logisticsName,
          logisticsCode,
          logisticsLogoUrl,
        });
        setWaybillChannelList(waybillCodeVOList);

        id && getUserLogisticsWayBillDetail(id, waybillCodeVOList);
      }
    },
    [getUserLogisticsWayBillDetail, id, queryWayBillList],
  );

  const findWaybillChannel = useCallback(
    (waybillChannelCode: string) => {
      return waybillChannelList?.find(
        (item) => item.waybillChannelCode === waybillChannelCode,
      );
    },
    [waybillChannelList],
  );

  const showModal = useCallback(() => {
    form.resetFields();
    setVisible(true);
    getWarehouseList();
    logisticsResourceNo && getWayBillChannelInfo(logisticsResourceNo);
  }, [form, getWarehouseList, getWayBillChannelInfo, logisticsResourceNo]);

  const handleCancel = useCallback(() => {
    setNetSiteType(NetSiteConfig.ByWarehouse);
    setLogisticsInfo(null);
    setWaybillChannelList([]);
    setProductTypeList([]);
    setWaybillChannelCode(null);
    setVisible(false);
  }, []);

  const handleOk = useCallback(() => {
    form.validateFields().then(async (values) => {
      const {
        channelNo,
        configList,
        standardTemplateInfo,
        userDefinedTemplateInfo,
        ...rest
      } = values;
      const netSiteList = handleFormatSendParams(configList);
      const {
        waybillChannelName: channelName,
        waybillChannelLogoUrl: channelLogo,
      } = findWaybillChannel(channelNo) || {};

      const params = {
        ...rest,
        standardTemplateId: standardTemplateInfo?.value,
        userDefinedTemplateId: userDefinedTemplateInfo?.value,
        userLogisticsId,
        netSiteType: +netSiteType,
        channelNo,
        channelName,
        channelLogo,
        netSiteList,
        id: id ? id : undefined,
      };
      const api = id ? editUserLogisticsWaybill : addUserLogisticsWaybill;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${id ? '编辑' : '新增'}成功`);
        onReload();
        handleCancel();
      }
    });
  }, [
    form,
    findWaybillChannel,
    userLogisticsId,
    netSiteType,
    id,
    editUserLogisticsWaybill,
    addUserLogisticsWaybill,
    onReload,
    handleCancel,
  ]);

  const onResetConfigList = useCallback(() => {
    form.setFieldsValue({
      [configListName]: [{}],
    });
  }, [form]);

  /**面单渠道变化 */
  const onWaybillChannelChange = useCallback(
    (value: string) => {
      if (value) {
        const {
          waybillChannelCode = '',
          productTypeVOList = [],
          platformTypeList,
        } = waybillChannelList.find(
          (item) => item.waybillChannelCode === value,
        ) || {};
        setWaybillChannelCode(waybillChannelCode);
        setProductTypeList(productTypeVOList);
        getShopList(platformTypeList);
      } else {
        setWaybillChannelCode(null);
        setProductTypeList([]);
      }

      onResetConfigList();
      form.setFieldsValue({
        baseProductTypeId: undefined,
        standardTemplateInfo: undefined,
        userDefinedTemplateInfo: undefined,
      });
    },
    [form, getShopList, onResetConfigList, waybillChannelList],
  );

  /**关联店铺授权变化-清空对应的网点 */
  const onAuthShopSelectChange = useCallback(
    (index: number, value: { label: string; value: string }) => {
      const list = form.getFieldValue(configListName);
      const newList = list.map((item, idx: number) => {
        if (index === idx) {
          return {
            ...item,
            authorizationShop: value,
            netSite: undefined,
          };
        }
        return item;
      });
      form.setFieldsValue({
        [configListName]: newList,
      });
    },
    [form],
  );

  const onTabChange = useCallback(
    (key: string) => {
      setNetSiteType(key as unknown as NetSiteConfig);
      onResetConfigList();
    },
    [onResetConfigList],
  );

  const title = useMemo(() => {
    const { logisticsName, logisticsTypeCaption } = logisticsInfo || {};
    return (
      <Space>
        <span>电子面单配置{logisticsName ? `-${logisticsName}` : null}</span>
        {logisticsTypeCaption ? (
          <Tag color="green">{logisticsTypeCaption}</Tag>
        ) : null}
      </Space>
    );
  }, [logisticsInfo]);

  /**已选择的仓库、店铺不能重复选择 */
  const { newShopList, newWarehouseList } = useMemo(() => {
    let selectedWarehouseIds: string[] = [];
    let selectedShopIds: string[] = [];
    if (configListValue?.length) {
      configListValue?.forEach((item: any) => {
        const { warehouseList = [], shopList = [] } = item || {};
        const warehouseIds = warehouseList?.map(
          (item: { value: string }) => item.value,
        );
        const shopIds = shopList?.map((item: { value: string }) => item.value);
        selectedWarehouseIds = selectedWarehouseIds.concat(warehouseIds);
        selectedShopIds = selectedShopIds.concat(shopIds);
      });
    }

    const newWarehouseList = warehouseList?.filter(
      (item) => !selectedWarehouseIds?.includes(item.id),
    );
    const newShopList = allShopData?.list?.filter(
      (item) => !selectedShopIds?.includes(item.id),
    );

    return { newWarehouseList, newShopList };
  }, [allShopData?.list, configListValue, warehouseList]);

  /**1、面单渠道为微信小店且物流资源编码为顺丰（SF）、京东（JD）、邮政电商标快（EYB）、邮政快递包裹（POSTB）、EMS（EMS）的产品类型必填；
   * 2、面单渠道不为微信小店且物流资源编码为顺丰、京东的产品类型必填。
   */
  const baseProductTypeIdRequired = useMemo(() => {
    if (logisticsResourceNo) {
      return (
        (waybillChannelCode === 'WXSTORE' &&
          ['SF', 'JD', 'EYB', 'POSTB', 'EMS'].includes(logisticsResourceNo)) ||
        (waybillChannelCode !== 'WXSTORE' &&
          ['SF', 'JD'].includes(logisticsResourceNo))
      );
    } else {
      return false;
    }
  }, [logisticsResourceNo, waybillChannelCode]);

  const senderSourceOptions = useMemo(
    () => [
      {
        label: '店铺联系人',
        value: 1,
        url: routerMap.shopManagement.route,
      },
      {
        label: '仓库联系人',
        value: 2,
        url: routerMap.warehouseMgmt.route,
      },
      {
        label: '分销联系人',
        value: 3,
        url: routerMap.distributorMgmt.route,
      },
    ],
    [],
  );

  const handleLink = useCallback(
    (url: string) => {
      url && openTab(url);
    },
    [openTab],
  );

  return {
    ...props,
    userLogisticsId,
    id,
    visible,
    title,
    form,
    netSiteType,
    waybillChannelList,
    productTypeList,
    configListValue,
    waybillChannelCode,
    warehouseList: newWarehouseList,
    shopList: newShopList,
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
  };
};
