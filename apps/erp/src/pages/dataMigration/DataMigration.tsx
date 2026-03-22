import {
  Button,
  Steps,
  Flex,
  Typography,
  FileSearchOutlined,
  Layout,
} from '@slt/base-ui';
import { ConfirmProductStep } from './steps/confirmProductStep';
import { SelectDataStep } from './steps/selectDataStep';
import { ExecuteMigrationStep } from './steps/executeMigrationStep';
import { useDataMigration } from './useDataMigration';
import { OperationLogModal } from '@slt/biz-ui';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';
import { MigrationStepEnum } from './types';

const { Link } = Typography;

const steps = [
  {
    title: '确认搬移产品',
  },
  {
    title: '选择搬移数据',
  },
  {
    title: '执行搬移',
  },
];

const DataMigration = () => {
  const {
    next,
    type,
    prev,
    form,
    executeFirstStep,
    current,
    executeMigrationStep,
    moduleMap,
    getDataMigration,
    closeActiveTab,
    logId,
    allSuccess,
  } = useDataMigration();

  return (
    <Layout className="h-full w-full">
      {type !== 'view' ? (
        <Steps
          type="navigation"
          current={current}
          onChange={() => {}}
          className="site-navigation-steps mb-xs bg-white"
          items={[
            {
              title: '确认搬移产品',
            },
            {
              title: '选中搬移产品',
            },
            {
              title: '执行搬移',
            },
          ]}
        />
      ) : null}
      <Flex justify="end" gap={4} className="mt-xs bg-white pr-[24px] pt-xs">
        {logId ? (
          <OperationLogModal
            isSpecialType
            operateModule={routerMap.dataMigration.name}
            searchSource={SystemLogType.ERP}
            triggerText={
              <Flex gap={4}>
                <FileSearchOutlined className="text-lg text-primary" />
                <Link>操作日志</Link>
              </Flex>
            }
            id={logId}
            tableId="1736304150112"
          />
        ) : null}
      </Flex>
      <Flex vertical gap={28} align="center" className="mb-[57px] flex-1">
        {current === MigrationStepEnum.账号校验 ? (
          <ConfirmProductStep form={form} onFinish={executeFirstStep} />
        ) : null}
        {current === MigrationStepEnum.迁移选择 ? (
          <SelectDataStep
            form={form}
            moduleMap={moduleMap}
            onFinish={executeMigrationStep}
          />
        ) : null}
        {current === MigrationStepEnum.迁移详情 ? (
          <ExecuteMigrationStep
            moduleData={getDataMigration}
            isAllSuccess={allSuccess}
          />
        ) : null}
      </Flex>
      <Flex
        justify="end"
        gap={8}
        className="fixed bottom-0 left-[60px] right-0 z-50 border-t bg-white px-base py-xs"
      >
        <Button onClick={() => closeActiveTab()}>关闭</Button>
        {current > MigrationStepEnum.账号校验 &&
        current !== MigrationStepEnum.迁移详情 ? (
          <Button style={{ margin: '0 8px' }} onClick={() => prev()}>
            返回上一步
          </Button>
        ) : null}
        {Number(current) < steps.length - 1 ? (
          <Button type="primary" onClick={() => form.submit()}>
            {current === MigrationStepEnum.账号校验 ? '下一步' : '开始搬移'}
          </Button>
        ) : null}
      </Flex>
    </Layout>
  );
};

export default DataMigration;
