/****
 *
 * @module 数据迁移顶层逻辑处理hooks
 * @description
 * 1、检查当前租户是否已有数据迁移任务，如果有则直接跳到第三步执行第三步逻辑
 * 2、校验当前租户是不是新账套，也就是有没有基础数据或单据数据，只要有任意基础数据或单据数量，则阻止并给予弹窗提示如下
 * 3、如果当前位于第三步 则需要轮询业务状态
 */

import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { Flex, Form, Modal, Typography, msgWarn } from '@slt/base-ui';
import {
  basicCheckMigrationTask,
  basicStartMigration,
  basicGetMigrationList,
  basicDMigrationPollingResult,
  getDataMigrationLogId,
  type DataMigrationUserInfoDto,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useActions, useTabs, useUserInfo } from '@/store/system';
import type { MigrationListItem, IMigrationModuleFormData } from './types';
import { moduleData, TaskStatus, MigrationStepEnum } from './types';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { GlobalPollingTaskEnum } from '@/store/type';
export const useDataMigration = () => {
  const { closeActiveTab, updateGlobalTabAttrById, startPolling } =
    useActions();
  const tabs = useTabs();
  const [allSuccess, setAllSuccess] = useState(false);
  const { openTab } = useOpenTab();
  const [companyOrMobile, setCompanyOrMobile] =
    useState<DataMigrationUserInfoDto>({
      companyOrMobile: '',
      password: '',
    });
  const userInfo = useUserInfo();
  const isAllFinishedRef = useRef(false);
  const [moduleMap, setModuleMap] = useState<Record<string, string>>({});
  const [type, setType] = useState<string>('');
  const [logId, setLogId] = useState<string>('');
  const [current, setCurrent] = useState<MigrationStepEnum>(0);
  const [migrationList, setMigrationList] = useState<MigrationListItem[]>([]);
  const [form] = Form.useForm<IMigrationModuleFormData | null>();
  const { mutate: checkMigrationTask } = useMutation(basicCheckMigrationTask);
  const { mutate: startMigration } = useMutation(basicStartMigration);
  const { mutate: getMigrationList } = useMutation(basicGetMigrationList);
  const { mutate: getLogId } = useMutation(getDataMigrationLogId);

  const handleCloseTab = useCallback(() => {
    return new Promise((resolve) => {
      if (current === MigrationStepEnum.迁移详情 && !isAllFinishedRef.current) {
        Modal.confirm({
          title: '提示',
          content: (
            <Flex vertical>
              <Typography.Text>确定要关闭当前搬移页面吗？</Typography.Text>
              <Typography.Text type="warning">
                注：关闭后，后台会继续执行该成搬移任务，搬移完成后会在系统右下角给予提示
              </Typography.Text>
            </Flex>
          ),
          onOk: () => {
            resolve(true);
          },
          onCancel: () => {
            resolve(false);
          },
        });
      } else {
        resolve(true);
      }
    });
  }, [current]);

  const currentTabsId = tabs.find(
    (el) => el.name === routerMap.dataMigration.name,
  );
  const getLog = useCallback(async () => {
    const res = await getLogId();
    if (res.success) {
      setLogId(res.data || '');
    }
  }, [getLogId]);
  useEffect(() => {
    getLog();
    if (!currentTabsId?.id) {
      return;
    }
    if (!isAllFinishedRef.current) {
      updateGlobalTabAttrById(currentTabsId?.id, {
        beforeClose: handleCloseTab,
      });
    }
  }, [
    handleCloseTab,
    updateGlobalTabAttrById,
    currentTabsId?.id,
    type,
    getLog,
  ]);

  const next = () => {
    setCurrent(current + 1);
  };

  const getDataMigration = useMemo(() => {
    const migrationMap = new Map(
      migrationList.map((item) => [item.businessType, item]),
    );
    return (
      moduleData
        ?.filter((module) => migrationMap.has(module.key))
        .map((module) => ({
          ...module,
          ...migrationMap.get(module.key),
        })) ?? []
    );
  }, [migrationList]);

  const prev = () => {
    setCurrent(current - 1);
  };

  /***轮询getMigrationList接口并赋值值给migrationList，直到migrationList中每个item的status都是3或者4才停止，或者页面卸载也停止 */
  const pollingGetMigrationList = useCallback(() => {
    let timer: any = null;
    let stopped = false;

    const poll = async () => {
      if (stopped) {
        return;
      }

      const res = await getMigrationList();
      if (!res.success) {
        stopped = true;
        if (timer) {
          clearTimeout(timer);
        }
        return;
      }
      if (res?.success && Array.isArray(res.data)) {
        setMigrationList(res.data);
        const allFinished =
          res.data.length &&
          res.data.every(
            (item: MigrationListItem) =>
              item.status === TaskStatus.搬移失败 ||
              item.status === TaskStatus.搬移完成,
          );
        if (allFinished) {
          isAllFinishedRef.current = true;
          setAllSuccess(true);
          return;
        }
      }

      timer = setTimeout(poll, 5000);
    };

    poll();

    // 返回停止函数
    return () => {
      stopped = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [getMigrationList, setMigrationList]);

  useEffect(() => {
    const simulatedTaskId = userInfo
      ? `${userInfo?.userId}-${userInfo?.tenantId || ''}`
      : null;
    let stopPolling: (() => void) | undefined;
    if (current === MigrationStepEnum.迁移详情) {
      stopPolling = pollingGetMigrationList();
    }

    return () => {
      if (stopPolling) {
        stopPolling();
      }
      if (
        !isAllFinishedRef.current &&
        current === MigrationStepEnum.迁移详情 &&
        simulatedTaskId
      ) {
        // 发起轮询
        startPolling(
          {
            request: {
              url: basicDMigrationPollingResult().url,
              method: basicDMigrationPollingResult().method,
            },
            taskId: simulatedTaskId,
            taskType: GlobalPollingTaskEnum.RECEIVEANDPAY,
            params: {},
            interval: 5000,
            msgConfig: {
              title: '一键搬移',
              description: '搬移任务已完成',
              openDetailTabs: {
                to: '/dataMigration',
              },
            },
          }, // 轮询间隔
        );
      }
    };
  }, [current, pollingGetMigrationList, startPolling, userInfo]);

  /**执行第一步逻辑 */
  const executeFirstStep = () => {
    /***校验表单合法性
     * 1、首先校验当前租户是否已经有正在执行的搬移任务，如果有需要阻止并给予弹窗提示如下；点击确认弹窗关闭
     * 2、校验当前租户是不是新账套，也就是有没有基础数据或单据数据，只要有任意基础数据或单据数量，则阻止并给予弹窗提示如下；点击确认弹窗关闭
     * 3、校验账号在老产品是否存在，不存在直接阻止并输入框变红，在输入框下面显示红色字体：输入的账号不存在，请检查
     * 4、校验账号是否为管理员账号，不是则直接阻止并输入框变红，在输入框下面显示红色字体：必须输入管理员账号
     * 5、上述校验通过的情况下，校验密码是否正确，若密码不正确，直接阻止并输入框变红，在输入框下面显示红色字体：密码错误，请重新输入
     * 6、上述校验通过，则切换到下一步
     */
    void form.validateFields().then(async (res) => {
      const taskResponse = await checkMigrationTask({
        companyOrMobile: res?.companyOrMobile,
        password: res?.password,
      });

      if (!taskResponse?.success) {
        if (taskResponse?.message === '用户不存在') {
          form.setFields([
            {
              name: 'companyOrMobile',
              errors: ['输入的账号不存在，请输入管理员账号'],
            },
          ]);
        }
        return;
      }

      setCompanyOrMobile({
        companyOrMobile: res?.companyOrMobile,
        password: res?.password,
      });
      next();
    });
  };

  /***开始迁移 */
  const executeMigrationStep = async () => {
    const selectedModules = form.getFieldsValue()?.modules || [];
    if (selectedModules?.length === 0) {
      msgWarn('请选择需要搬移的模块');
      return;
    }

    const simulatedStartMigrationResponse = await startMigration({
      types: selectedModules,
      companyOrMobile: companyOrMobile.companyOrMobile,
      password: companyOrMobile.password,
    });
    if (simulatedStartMigrationResponse.success) {
      next();
    }
  };

  const getFirstStep = useCallback(async () => {
    const res = await getMigrationList();
    if (res.success && Array.isArray(res.data) && res.data.length > 0) {
      setCurrent(2);
      setType('view');
    }
  }, [getMigrationList, openTab]);
  useEffect(() => {
    getFirstStep();
    if (type) {
      setCurrent(2);
    }
  }, [type, getFirstStep]);
  return {
    next,
    prev,
    form,
    current,
    executeFirstStep,
    executeMigrationStep,
    moduleMap,
    getDataMigration,
    closeActiveTab,
    type,
    logId,
    allSuccess,
  };
};
