import { useCallback, useEffect, useState } from 'react';
import { cloneDeep } from 'lodash-es';
import { Form, msgSuccess } from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  tmsLogisticsUserDefinedTemplateDetail,
  tmsLogisticsUserDefinedTemplateEditorFieldMapping,
  tmsLogisticsUserDefinedTemplateUpdate,
} from '@slt/services';
import { useActions } from '@/store/system';
import type { CustomTemplateProps } from '../types';
import type { ControlInfo, FormValues, TemplateInfo } from '../../types';
import { CustomTemplateType } from '../../constants';
import { handleSortControlList } from '../../utils/fnUtils';
import { transformCustomTemplateCN } from '../../utils/transformXML/transformCN';
import { useLocalPrinterList } from '@/hooks/bizHooks/print/useLocalPrinterList';
import { useQuickDelete } from '../../utils/useQuickDelete';

export const useCustomTemplate = (props: CustomTemplateProps) => {
  const { id } = props;
  /**当前模板宽高 */
  const [templateInfo, setTemplateInfo] = useState<Partial<TemplateInfo>>({});
  /**打印项配置项信息 */
  const [templateFieldInfo, setTemplateFieldInfo] = useState({});
  /**控件list */
  const [controlList, setControlList] = useState<ControlInfo[]>([]);
  /**当前激活控件id */
  const [currentId, setCurrentId] = useState<string | undefined>(undefined);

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

  /**获取打印项配置项信息 */
  const getLogisticsTemplateConf = useCallback(
    async (type: number) => {
      const res = await queryTemplateFieldConf({ type });
      if (res.success && res.data) {
        setTemplateFieldInfo(res.data);
      }
    },
    [queryTemplateFieldConf],
  );

  const getTemplateDetail = useCallback(
    async (id: string) => {
      const res = await queryTemplateDetail(id);
      if (res.success && res.data) {
        const {
          templateName,
          printer,
          width = 210,
          height = 197,
          customAreaInfo,
          templateClassifyNo,
        } = res.data || {};
        form.setFieldsValue({
          templateName,
          printer,
          width: Number(width),
          height: Number(height),
        });
        setTemplateInfo({
          customWidth: Number(width),
          customHeight: Number(height),
        });
        if (customAreaInfo) {
          setControlList(parseJSON(customAreaInfo, 'array'));
        }

        /**通过模板类型获取对应配置 */
        if (templateClassifyNo) {
          void getLogisticsTemplateConf(
            CustomTemplateType[
            templateClassifyNo as keyof typeof CustomTemplateType
            ],
          );
        }
      }
    },
    [form, getLogisticsTemplateConf, queryTemplateDetail],
  );

  useEffect(() => {
    id && void getTemplateDetail(id);
  }, [getLogisticsTemplateConf, getTemplateDetail, id]);

  const handleSave = useCallback(() => {
    if (id) {
      void form.validateFields().then(async (values) => {
        const { width, height } = values;
        const xml = transformCustomTemplateCN({
          width,
          height,
          controlList,
        });

        const params = {
          ...values,
          id,
          xml,
          customAreaInfo: handleSortControlList(controlList),
        };
        const res = await updateTemplate(params);
        if (res.success) {
          msgSuccess('保存成功');
          closeAndRefreshPrevTab();
        }
      });
    }
  }, [closeAndRefreshPrevTab, controlList, form, id, updateTemplate]);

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
      msgSuccess('添加成功');
    },
    [controlList],
  );

  //删除控件
  const onDeleteControl = useCallback(
    (id: string) => {
      const newControlList = controlList.filter((item) => item.id !== id);
      setControlList(newControlList);
      setCurrentId(undefined);
      msgSuccess('删除成功');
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

  return {
    loading,
    saveLoading,
    form,
    templateInfo,
    controlList,
    currentId,
    templateFieldInfo,
    printerList,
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
  };
};
