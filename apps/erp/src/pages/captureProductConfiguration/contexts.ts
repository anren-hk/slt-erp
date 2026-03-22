import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { createCtx } from '@slt/utils';
import type { FieldMappingTab } from './constants';
import type { Dispatch, SetStateAction } from 'react';
import type { HubDockingErpSettingsGetDTO } from '@slt/services';
import type { DataSourceType } from './components/FieldMappingCom/itemRules';

export type GeneralSettingFormType = {
  includeItemType: number[];
  keywordType: number;
  keywordList?: string;
};
export type ComboRulesFormType = {
  comRulesList: DataSourceType[];
};
export type ItemRulesFormType = {
  itemRulesList: DataSourceType[];
};

export type CaptureProductConfigurationContext = {
  generalSettingForm: FormInstance<GeneralSettingFormType>;
  itemRulesForm: FormInstance<ItemRulesFormType>;
  comboRulesForm: FormInstance<ComboRulesFormType>;
  fieldMappingActiveKey: FieldMappingTab;
  settingDetail: HubDockingErpSettingsGetDTO;
  erpName: string;
  setFieldMappingActiveKey: Dispatch<SetStateAction<FieldMappingTab>>;
};

const [
  useCaptureProductConfigurationContext,
  CaptureProductConfigurationContextProvider,
] = createCtx<CaptureProductConfigurationContext>();

export {
  CaptureProductConfigurationContextProvider,
  useCaptureProductConfigurationContext,
};
