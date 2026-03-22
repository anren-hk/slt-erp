import { Form, msgSuccess, msgWarn, type StrOption } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  stockPlatformBillCategoryConditionQuery,
  stockPlatformBillCategoryConditionSave,
  stockPlatformBillCategoryFieldQuery,
  stockPlatformBillCategoryQuery,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  platformBillTypeList,
  ConditionTypeEnum,
  type ProcessingRulesFormValues,
  type ProcessingRulesDTO,
  type PlatformBillTypeParamsType,
} from './types';

const initRules = {
  conditionType: ConditionTypeEnum['满足'],
  platformBillFieldValue: [{ conditionType: ConditionTypeEnum['满足'] }],
};

export const useBillsProcessingRules = () => {
  const [customProList, setCustomProList] = useState<StrOption[]>([]); // 自定义项目
  const [systemProList, setSystemProList] = useState<StrOption[]>([]); // 系统默认账单项目
  const [categoryFields, setCategoryFields] = useState<StrOption[]>([]); // 当前平台账单类型可选择的字段

  const [currentProjectId, setCurrentProjectId] = useState<string>(); // 当前选中的账单项目
  const [unSavedRules, setUnSavedRules] =
    useState<Record<string, ProcessingRulesDTO[]>>(); // 未保存的账单项目规则

  const rulesChangedRef = useRef(false); // 当前账单项目规则变化
  const rulesSavedRef = useRef(false);

  const [form] = Form.useForm<ProcessingRulesFormValues>();
  const formBillType = Form.useWatch('billType', form);

  const selectedPlatformParams = useMemo(
    () => platformBillTypeList.find((r) => r.value === formBillType)?.params,
    [formBillType],
  );

  const { mutate: queryProjectsAsync, isMutating: queryProjectsLoading } =
    useMutation(stockPlatformBillCategoryQuery);
  const { mutate: queryRulesAsync, isMutating: queryRulesLoading } =
    useMutation(stockPlatformBillCategoryConditionQuery);
  const { mutate: queryCategoryFieldAsync } = useMutation(
    stockPlatformBillCategoryFieldQuery,
  );
  const { mutate: saveRulesAsync, isMutating: saveLoading } = useMutation(
    stockPlatformBillCategoryConditionSave,
  );

  /** 选中账单项目 */
  const handleSelectedProject = useCallback(
    async (item: StrOption) => {
      if (unSavedRules?.[item.value]?.length) {
        // 切换的账单项目存在上次编辑未保存的规则，直接回显
        form.setFieldsValue({ conditionList: unSavedRules[item.value] });
      } else {
        // 当前账单项目不存在未保存的规则，则调接口查询规则
        const { success, data } = await queryRulesAsync({
          categoryId: item.value,
        });
        if (success && data) {
          form.setFieldsValue({
            conditionList: data.length ? data : [initRules],
          });
        }
      }
    },
    [form, queryRulesAsync, unSavedRules],
  );

  /** 查平台可选择的字段 */
  const handleQueryFieldsByPlatform = useCallback(
    async (params: PlatformBillTypeParamsType) => {
      const { success, data } = await queryCategoryFieldAsync({
        platformBillType: params.type,
        platformBillSubType: params.subType,
      });
      if (success && data) {
        setCategoryFields(data.map((r) => ({ label: r.field, value: r.code })));
      }
    },
    [queryCategoryFieldAsync],
  );

  /** 查询平台下的账单项目 */
  const handleQueryProjectsByPlatform = useCallback(
    async (params: PlatformBillTypeParamsType, init: boolean) => {
      const { success, data } = await queryProjectsAsync({
        platformBillType: params.type,
        platformBillSubType: params.subType,
        platformType: params.platformType,
      });
      if (success && data) {
        if (!data.length) {
          // 没有账单项目，要重置已设置的账单项目和规则
          form.resetFields(['project', 'conditionList']);
          setCustomProList([]);
          setSystemProList([]);
          return;
        }

        const newCustomProList = data
          .filter((r) => !r.sysDefault)
          .map((r) => ({ label: r.categoryName, value: r.id }));
        const newSystemProList = data
          .filter((r) => r.sysDefault)
          .map((r) => ({ label: r.categoryName, value: r.id }));

        setCustomProList(newCustomProList);
        setSystemProList(newSystemProList);

        if (init) {
          // 初始化默认选中第一个自定义项目并查询规则
          const defaultProject = newCustomProList.length
            ? newCustomProList[0]
            : newSystemProList[0];
          form.setFieldsValue({ project: defaultProject });
          void handleSelectedProject(defaultProject);
          setCurrentProjectId(defaultProject.value);
        }
      }
    },
    [form, handleSelectedProject, queryProjectsAsync],
  );

  /** 选中平台 */
  const handleSelectedPlatform = useCallback(
    (type: string, init = false) => {
      const { params } =
        platformBillTypeList.find((r) => r.value === type) || {};
      if (!params) {
        return;
      }

      void handleQueryProjectsByPlatform(params, init);
      void handleQueryFieldsByPlatform(params);
    },
    [handleQueryProjectsByPlatform, handleQueryFieldsByPlatform],
  );

  /** 添加自定义项目 */
  const handleAddedNewProject = useCallback(
    (newItem: StrOption) => {
      const { billType } = form.getFieldsValue();
      if (billType) {
        void handleSelectedPlatform(billType);
      }

      form.setFieldsValue({ project: newItem });
      void handleSelectedProject(newItem);
    },
    [form, handleSelectedPlatform, handleSelectedProject],
  );

  /** 编辑自定义项目-更新项目列表 */
  const handleEditProject = useCallback(() => {
    const { billType } = form.getFieldsValue();
    if (billType) {
      void handleSelectedPlatform(billType);
    }
  }, [form, handleSelectedPlatform]);

  /** 删除自定义项目-更新项目列表 */
  const handleDeleteProject = useCallback(
    (item: StrOption) => {
      const { billType, project } = form.getFieldsValue();
      if (billType) {
        // 若删除的是当前选中的项目，则再去选中第一个自定义项目
        void handleSelectedPlatform(billType, item.value === project?.value);
      }
    },
    [form, handleSelectedPlatform],
  );

  const handleRulesChange = useCallback(() => {
    rulesChangedRef.current = true;
    rulesSavedRef.current = false;
  }, []);

  const handleValuesChange = useCallback(
    (changed: ProcessingRulesFormValues) => {
      if ('billType' in changed && changed?.billType) {
        // 切换平台
        if (
          rulesChangedRef.current &&
          !rulesSavedRef.current &&
          currentProjectId
        ) {
          // 编辑了账单项目规则但未保存，需要保存当前编辑的规则
          const { conditionList = [] } = form.getFieldsValue();
          setUnSavedRules((prev) => ({
            ...prev,
            [currentProjectId]: conditionList,
          }));
        }

        rulesChangedRef.current = false;
        rulesSavedRef.current = false;
        void handleSelectedPlatform(changed.billType, true);
      } else if ('project' in changed && changed?.project?.value) {
        // 切换账单项目
        const { value: projectId } = changed?.project || {};

        if (
          rulesChangedRef.current &&
          !rulesSavedRef.current &&
          currentProjectId
        ) {
          // 编辑了账单项目规则但未保存，需要保存当前编辑的规则
          const { conditionList = [] } = form.getFieldsValue();
          setUnSavedRules((prev) => ({
            ...prev,
            [currentProjectId]: conditionList,
          }));
        }

        rulesChangedRef.current = false;
        rulesSavedRef.current = false;

        if (unSavedRules?.[projectId]?.length) {
          // 切换的账单项目存在上次编辑未保存的规则，直接回显
          form.setFieldsValue({ conditionList: unSavedRules[projectId] });
        } else {
          void handleSelectedProject(changed.project);
        }

        setCurrentProjectId(projectId);
      } else if ('conditionList' in changed) {
        handleRulesChange();
      }
    },
    [
      currentProjectId,
      form,
      handleSelectedPlatform,
      handleSelectedProject,
      unSavedRules,
      handleRulesChange,
    ],
  );

  /** 添加规则 */
  const handleAddNewRules = useCallback(() => {
    const { project, conditionList = [] } = form.getFieldsValue();
    if (!project?.value) {
      // 未选择账单项目，不允许添加规则
      msgWarn('请先选择账单项目');
      return;
    }

    const newRules = [
      ...conditionList,
      { conditionType: ConditionTypeEnum['或者'] },
    ];
    form.setFieldsValue({ conditionList: newRules });
    handleRulesChange();
  }, [form, handleRulesChange]);

  /** 删除规则 */
  const handleDeleteRules = useCallback(
    (index: number) => {
      const { conditionList = [] } = form.getFieldsValue();
      const newRules = [...conditionList];
      newRules.splice(index, 1);
      if (!index) {
        // 删除的是第一条规则，则新的第一条规则的conditionType要改成满足
        newRules[0].conditionType = ConditionTypeEnum['满足'];
      }

      form.setFieldsValue({ conditionList: newRules });
      handleRulesChange();
    },
    [form, handleRulesChange],
  );

  /** 保存规则 */
  const handleSaveRules = useCallback(async () => {
    const { project, conditionList } = form.getFieldsValue();
    if (!project?.value) {
      msgWarn('请选择账单项目');
      return;
    } else if (!conditionList?.length) {
      msgWarn('请至少添加一条规则');
      return;
    }

    const params = {
      categoryId: project.value,
      conditionList,
    };

    const res = await saveRulesAsync(params);
    if (res.success) {
      msgSuccess('保存成功');
      // 保存成功的项目规则需要从未保存规则里去掉
      const { [project.value]: _, ...rest } = unSavedRules || {};
      setUnSavedRules(rest);
      rulesChangedRef.current = false;
      rulesSavedRef.current = true;
    }
  }, [form, saveRulesAsync, unSavedRules]);

  useEffect(() => {
    // 平台默认选择【淘系(支付宝)】
    form.setFieldsValue({ billType: platformBillTypeList[0].value });
    void handleSelectedPlatform(platformBillTypeList[0].value, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    form,
    customProList,
    systemProList,
    categoryFields,
    queryProjectsLoading,
    queryRulesLoading,
    saveLoading,
    selectedPlatformParams,
    handleAddedNewProject,
    handleEditProject,
    handleDeleteProject,
    handleValuesChange,
    handleAddNewRules,
    handleDeleteRules,
    handleSaveRules,
    handleRulesChange,
  };
};
