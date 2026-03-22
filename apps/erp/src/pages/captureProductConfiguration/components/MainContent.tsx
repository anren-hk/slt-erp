import { Button, Flex, Form, msgSuccess } from '@slt/base-ui';
import GeneralSettings from './GeneralSettings';
import FieldMappingCom from './FieldMappingCom';
import {
  CaptureProductConfigurationContextProvider,
  type CaptureProductConfigurationContext,
  type ComboRulesFormType,
  type GeneralSettingFormType,
  type ItemRulesFormType,
} from '../contexts';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { FieldMappingTab } from '../constants';

import {
  hubDockingErpSettingsGet,
  hubDockingErpSettingsSave,
  type HubDockingErpSettingsGetDTO,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { isEmpty } from 'lodash-es';
import { parseJSON } from '@slt/base-utils';
import { useActions } from '@/store/system';
import { getProcessedKeywordList } from '../utils';

export const MainContent = (props: { id: string; erpName: string }) => {
  const { id, erpName } = props;
  const [fieldMappingActiveKey, setFieldMappingActiveKey] = useState(
    FieldMappingTab.单品字段对应规则,
  );
  const { closeActiveTab } = useActions();
  const [generalSettingForm] = Form.useForm<GeneralSettingFormType>();
  const [itemRulesForm] = Form.useForm<ItemRulesFormType>();
  const [comboRulesForm] = Form.useForm<ComboRulesFormType>();

  const { mutate: saveMutate } = useMutation(hubDockingErpSettingsSave);

  const [settingDetail, setSettingDetail] =
    useState<HubDockingErpSettingsGetDTO>({
      fieldList: [],
    });

  const { data, reload } = useQuery(
    hubDockingErpSettingsGet({
      dockingId: id,
      bizType: 1,
    }),
    {
      queryOptions: {
        enabled: !!id,
      },
    },
  );

  useEffect(() => {
    if (!isEmpty(data)) {
      if (data?.config) {
        const res = parseJSON<{
          echoKeywordList?: string;
          keywordList?: string;
        }>(data.config, 'object');
        generalSettingForm.setFieldsValue({
          ...res,
          keywordList: res?.echoKeywordList ?? res?.keywordList,
        });
      }

      setSettingDetail(data);
    }
  }, [data, generalSettingForm]);

  const contextValue = useMemo((): CaptureProductConfigurationContext => {
    return {
      generalSettingForm,
      itemRulesForm,
      comboRulesForm,
      fieldMappingActiveKey,
      settingDetail,
      erpName,
      setFieldMappingActiveKey,
    };
  }, [
    generalSettingForm,
    itemRulesForm,
    comboRulesForm,
    fieldMappingActiveKey,
    settingDetail,
    erpName,
  ]);

  const submit = useCallback(() => {
    Promise.all([
      generalSettingForm.validateFields(),
      itemRulesForm.validateFields(),
      comboRulesForm.validateFields(),
    ])
      .then(async ([generalValues, itemValues, comboValues]) => {
        const { includeItemType, keywordType, keywordList } = generalValues;
        const res = await saveMutate({
          dockingId: id,
          bizType: 1,
          ...(data?.configId ? { configId: data?.configId } : {}),
          config: JSON.stringify({
            includeItemType,
            keywordType,
            keywordList: getProcessedKeywordList([keywordList ?? '']),
            /**
             * 回显用到
             */
            echoKeywordList: keywordList,
          }),
          fieldList: [...itemValues.itemRulesList, ...comboValues.comRulesList],
        });
        if (res.success) {
          msgSuccess('保存成功');
          reload();
        }
      })
      .catch(() => {});
  }, [
    comboRulesForm,
    data?.configId,
    generalSettingForm,
    id,
    itemRulesForm,
    reload,
    saveMutate,
  ]);
  return (
    <CaptureProductConfigurationContextProvider value={contextValue}>
      <div className="flex h-full w-full pb-[60px]">
        <Flex vertical>
          <GeneralSettings />
          <FieldMappingCom />
        </Flex>
        <Flex
          justify="end"
          gap={8}
          style={{ width: 'calc(100% - 60px)' }}
          className="shadow-m border-gray-200 fixed bottom-0 right-0 z-10 border-t bg-white px-base pb-sm pt-xs"
        >
          <Button size="large" onClick={() => closeActiveTab()}>
            取消
          </Button>
          <Button size="large" type="primary" onClick={submit}>
            保存
          </Button>
        </Flex>
      </div>
    </CaptureProductConfigurationContextProvider>
  );
};
