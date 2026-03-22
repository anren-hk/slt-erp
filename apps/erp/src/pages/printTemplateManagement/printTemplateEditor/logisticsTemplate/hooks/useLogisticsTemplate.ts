import { useCallback, useEffect, useState } from 'react';
import { cloneDeep, isEmpty } from 'lodash-es';
import { Form, msgSuccess } from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { useActions } from '@/store/system';
import { useMutation } from '@slt/net-query';
import {
  tmsLogisticsTemplatePrintConfig,
  tmsLogisticsUserDefinedTemplateDetail,
  tmsLogisticsUserDefinedTemplateEditorFieldMapping,
  tmsLogisticsUserDefinedTemplateUpdate,
} from '@slt/services';
import type { LogisticsTemplateProps } from '../types';
import type {
  ControlInfo,
  FormValues,
  BasicFieldDTO,
  TemplateInfo,
  GoodsGroupInfoDTO,
} from '../../types';
import { handleSortControlList, transformXmlFn } from '../../utils/fnUtils';
import { useLocalPrinterList } from '@/hooks/bizHooks/print/useLocalPrinterList';
import { useQuickDelete } from '../../utils/useQuickDelete';
import { ControlType, defaultGoodsGroupInfo } from '../../constants';
import type { ChannelCodeEnum } from '../../constants';

export const useLogisticsTemplate = (props: LogisticsTemplateProps) => {
  const { id } = props;
  /**当前模板宽高、自定义区域宽高 */
  const [templateInfo, setTemplateInfo] = useState<Partial<TemplateInfo>>({});
  /**打印项配置项信息 */
  const [templateFieldInfo, setTemplateFieldInfo] = useState({});
  /**控件list */
  const [controlList, setControlList] = useState<ControlInfo[]>([]);
  /**当前激活控件id */
  const [currentId, setCurrentId] = useState<string | undefined>(undefined);
  /**商品组合打印项配置 */
  const [goodsGroupInfo, setGoodsGroupInfo] = useState<
    GoodsGroupInfoDTO | undefined
  >(defaultGoodsGroupInfo);

  const [form] = Form.useForm<FormValues>();

  const { printerList, onRefreshPrinter } = useLocalPrinterList();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const { mutate: queryTemplateDetail, isMutating: loading } = useMutation(
    tmsLogisticsUserDefinedTemplateDetail,
  );
  const { mutate: updateTemplate, isMutating: saveLoading } = useMutation(
    tmsLogisticsUserDefinedTemplateUpdate,
  );
  const { mutate: queryTemplateFieldConf } = useMutation(
    tmsLogisticsUserDefinedTemplateEditorFieldMapping,
  );
  const { mutate: queryGoodsDetailPrintInfo } = useMutation(
    tmsLogisticsTemplatePrintConfig,
  );

  /**获取打印项配置项信息 */
  const getLogisticsTemplateConf = useCallback(async () => {
    const res = await queryTemplateFieldConf({ type: 1 });
    if (res.success && res.data) {
      const { goodsCustomField, ...rest } = res.data || {};
      const newGoodsCustomField = {
        title: goodsCustomField?.title,
        fieldList: goodsCustomField?.fieldList?.map((item) => ({
          ...item,
          label: `[${item.label}]`,
        })),
      };
      setTemplateFieldInfo({
        ...rest,
        goodsCustomField: newGoodsCustomField,
      });
    }
  }, [queryTemplateFieldConf]);

  /**获取商品明细配置项 */
  const getGoodsDetailPrintInfo = useCallback(async () => {
    const res = await queryGoodsDetailPrintInfo(1);
    if (res.success && res.data) {
      const { customAreaInfo, ...rest } = res.data?.configInfoDTO || {};
      const obj = parseJSON<BasicFieldDTO>(customAreaInfo, 'object');
      const values = {
        ...(!isEmpty(obj) ? obj : defaultGoodsGroupInfo),
        ...rest,
      };
      setGoodsGroupInfo(values);
    }
  }, [queryGoodsDetailPrintInfo]);

  const getTemplateDetail = useCallback(
    async (id: string) => {
      const res = await queryTemplateDetail(id);
      if (res.success && res.data) {
        const {
          channelNo,
          templateName,
          printer,
          standardTemplateImageUrl,
          waybillWidth = 76,
          waybillHeight = 130,
          width = 76,
          height = 30,
          customAreaInfo,
        } = res.data || {};
        form.setFieldsValue({
          templateName,
          printer,
          width: Number(width),
          height: Number(height),
        });
        setTemplateInfo({
          standardWidth: Number(waybillWidth),
          standardHeight: Number(waybillHeight),
          customWidth: Number(width),
          customHeight: Number(height),
          standardTemplateImageUrl,
          channelNo: channelNo as ChannelCodeEnum,
        });
        if (customAreaInfo) {
          setControlList(parseJSON(customAreaInfo, 'array'));
        }
      }
    },
    [form, queryTemplateDetail],
  );

  useEffect(() => {
    void getLogisticsTemplateConf();
    void getGoodsDetailPrintInfo();
    id && void getTemplateDetail(id);
  }, [
    getGoodsDetailPrintInfo,
    getLogisticsTemplateConf,
    getTemplateDetail,
    id,
  ]);

  const handleSave = useCallback(() => {
    if (id) {
      void form.validateFields().then(async (values) => {
        const { width, height } = values;
        const { channelNo = 'CN' } = templateInfo;
        /**当用户在其他模板修改了商品明细打印项，保存的时候也需要同步更新。
         * 聚水潭是当用户任意修改一个模板商品明细打印项，会同步更新所有模板。
         * //TODO待产品出需求后端实现后-这里逻辑可以去掉
         */
        const { fieldList, label, value } = goodsGroupInfo || {};
        const newControlList = controlList?.map((item) => {
          if (item.type === ControlType?.Group) {
            return { ...item, fieldList, label, value };
          }
          return item;
        }) as ControlInfo[];

        const xml = transformXmlFn[channelNo]?.({
          channelCode: channelNo as ChannelCodeEnum,
          width,
          height,
          controlList: newControlList,
        });
        const params = {
          ...values,
          id,
          xml,
          customAreaInfo: handleSortControlList(newControlList),
        };
        const res = await updateTemplate(params);
        if (res.success) {
          msgSuccess('保存成功');
          closeAndRefreshPrevTab();
        }
      });
    }
  }, [
    closeAndRefreshPrevTab,
    controlList,
    form,
    goodsGroupInfo,
    id,
    templateInfo,
    updateTemplate,
  ]);

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const onValuesChange = useCallback(
    (obj: FormValues) => {
      //宽度
      if ('width' in obj) {
        setTemplateInfo({
          ...templateInfo,
          customWidth: obj['width'],
        });
      }
      //高度
      if ('height' in obj) {
        setTemplateInfo({
          ...templateInfo,
          customHeight: obj['height'],
        });
      }
    },
    [templateInfo],
  );

  /**添加控件 */
  const onAddControl = useCallback(
    (values: ControlInfo) => {
      const newControlList = cloneDeep(controlList);
      newControlList.push(values);
      setControlList(newControlList);
    },
    [controlList],
  );

  //删除控件
  const onDeleteControl = useCallback(
    (id: string) => {
      const newControlList = controlList.filter((item) => item.id !== id);
      setControlList(newControlList);
      setCurrentId(undefined);
    },
    [controlList],
  );

  //控件属性改变
  const onAttributeChange = useCallback(
    (id: string, values: ControlInfo) => {
      const newControlList = controlList.map((item) => {
        if (item.id === id) {
          item = { ...item, ...values };
        }
        return item;
      });
      setControlList(newControlList);
    },
    [controlList],
  );

  /**获取当前激活控件信息 */
  const getCurrentControlInfo = useCallback(() => {
    return controlList.find((item) => item.id === currentId);
  }, [controlList, currentId]);

  /**清空所有控件 */
  const handleClear = useCallback(() => {
    setCurrentId(undefined);
    setControlList([]);
  }, []);

  /**快速删除当前选中控件 */
  useQuickDelete({
    currentId,
    onDelete: onDeleteControl,
  });

  /**更新商品明细 */
  const updateGoodsDetailInfo = useCallback(
    (obj: BasicFieldDTO) => {
      const { fieldList, label, value } = obj || {};
      const newControlList = controlList.map((item) => {
        if (item.type === ControlType.Group) {
          item = { ...item, fieldList, label, value };
        }
        return item;
      });
      setControlList(newControlList);
      setGoodsGroupInfo({
        ...goodsGroupInfo,
        ...obj,
      });
    },
    [controlList, goodsGroupInfo],
  );

  return {
    loading,
    saveLoading,
    form,
    templateInfo,
    controlList,
    currentId,
    templateFieldInfo,
    printerList,
    goodsGroupInfo,
    onRefreshPrinter,
    onValuesChange,
    setCurrentId,
    onAttributeChange,
    onDeleteControl,
    onAddControl,
    getCurrentControlInfo,
    handleClear,
    handleCancel,
    handleSave,
    updateGoodsDetailInfo,
  };
};
