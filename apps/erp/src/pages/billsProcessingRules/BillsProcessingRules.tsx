import {
  Alert,
  Button,
  Condition,
  Flex,
  Form,
  LinkButton,
  MinusCircleFilled,
  Select,
  Spin,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { useBillsProcessingRules } from './useBillsProcessingRules';
import { ProjectListFormItem } from './projectListFormItem/ProjectListFormItem';
import { RearrangeBillsModal } from './rearrangeBillsModal/RearrangeBillsModal';
import { enumToOptions } from '@slt/utils';
import {
  platformBillTypeList,
  PlatformBillFieldTypeEnum,
  ConditionTypeEnum,
} from './types';
import { RuleListDescFormItem } from './ruleListDescFormItem/RuleListDescFormItem';
import { useStyles } from './BillsProcessingRules.styles';
import { authIdsMap } from '@/constants/authIds';
import { DELETE_ICON_CLASS, DISABLED_ICON_CLASS } from './data';

/** 账单处理规则 */
const BillsProcessingRules = () => {
  const {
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
  } = useBillsProcessingRules();

  const { styles, cx } = useStyles();
  const { hasAuth: hasEditAuth } = useAuthProps({
    authId: authIdsMap.billsProcessingRules.edit,
  });

  return (
    <Flex vertical className="h-full w-full bg-white">
      <div className="p-sm">
        <Typography.Title level={4}>账单处理规则</Typography.Title>
        <Alert
          type="info"
          message={
            <Flex vertical>
              <Typography.Text>
                1、淘系/京东/拼多多/抖音/快手/微信小店的账单均由系统自动处理，无需人工设置匹配规则。若用户手工设置某账单项目的匹配规则，则该账单项目将会以用户手工设置的规则来归集，不再执行系统逻辑
              </Typography.Text>
              <Typography.Text>
                2、除淘系/京东/拼多多/抖音/快手/微信小店外的其他平台的账单规则需用户自己设置，符合规则的账单将被整理进入对应的账单项目
              </Typography.Text>
            </Flex>
          }
        />
      </div>
      <Form
        form={form}
        enableUnsavedWarning={false}
        className={styles.form}
        onValuesChange={handleValuesChange}
      >
        <Flex
          vertical
          className="w-[260px] border-r border-solid border-fill-secondary py-sm pl-sm"
        >
          <Form.Item name="billType" className="pb-sm pr-xs">
            <Select
              placeholder="请选择"
              className="mr-sm"
              options={platformBillTypeList}
            />
          </Form.Item>
          <div className="flex-1 overflow-y-auto pr-xs">
            <Spin spinning={queryProjectsLoading}>
              <Form.Item name="project">
                <ProjectListFormItem
                  hasEditAuth={hasEditAuth}
                  selectedPlatformParams={selectedPlatformParams}
                  customProList={customProList}
                  systemProList={systemProList}
                  onAddNewProject={handleAddedNewProject}
                  onEditProject={handleEditProject}
                  onDeleteProject={handleDeleteProject}
                />
              </Form.Item>
            </Spin>
          </div>
        </Flex>
        <Flex vertical flex={1} className="pb-sm">
          <div className="mb-sm border-b border-solid border-fill-tertiary p-sm">
            <RearrangeBillsModal
              rulesForm={form}
              selectedPlatformParams={selectedPlatformParams}
            />
          </div>
          <Flex
            justify="space-between"
            align="center"
            className="bg-fill-quaternary px-sm py-xs"
          >
            <Typography.Title level={4} className="!mb-0">
              匹配规则设置
            </Typography.Title>
            <Button
              type="primary"
              loading={saveLoading}
              authId={{
                authId: authIdsMap.billsProcessingRules.edit,
                authType: 'disabled',
                tip: '无编辑权限，请联系管理员开通',
              }}
              onClick={handleSaveRules}
            >
              保存
            </Button>
          </Flex>
          <div className="p-sm">
            <LinkButton
              sceneType="add"
              authId={{
                authId: authIdsMap.billsProcessingRules.edit,
                authType: 'disabled',
                tip: '无编辑权限，请联系管理员开通',
              }}
              onClick={handleAddNewRules}
            >
              新增规则
            </LinkButton>
          </div>
          <Spin
            spinning={queryProjectsLoading || queryRulesLoading}
            wrapperClassName={styles.rules_spin}
          >
            <Condition visible={!hasEditAuth}>
              <div className="absolute left-0 top-0 z-10 h-full w-full cursor-not-allowed" />
            </Condition>
            <Flex
              vertical
              className="h-full w-full overflow-y-auto pl-[20px] pr-xl text-success"
            >
              <Form.List name="conditionList">
                {(fields) => (
                  <>
                    {fields.map((item) => {
                      const options = enumToOptions(
                        ConditionTypeEnum,
                        item.name ? [ConditionTypeEnum['满足']] : [],
                      );

                      return (
                        <Flex
                          key={item.name}
                          align="flex-start"
                          className="mb-[66px]"
                        >
                          <Flex gap={24}>
                            <Form.Item
                              name={[item.name, 'conditionType']}
                              className="w-[120px]"
                            >
                              <Select
                                placeholder="请选择"
                                disabled={!item.name || !hasEditAuth}
                                options={options}
                              />
                            </Form.Item>
                            <Form.Item
                              name={[item.name, 'platformBillField']}
                              className="w-[180px]"
                            >
                              <Select
                                placeholder="请选择"
                                options={categoryFields}
                                disabled={!hasEditAuth}
                              />
                            </Form.Item>
                            <Form.Item
                              name={[item.name, 'platformBillFieldType']}
                              className="w-[120px]"
                              initialValue={PlatformBillFieldTypeEnum['包含']}
                            >
                              <Select
                                placeholder="请选择"
                                disabled={!hasEditAuth}
                                options={enumToOptions(
                                  PlatformBillFieldTypeEnum,
                                )}
                              />
                            </Form.Item>
                          </Flex>
                          <RuleListDescFormItem
                            itemIndex={item.name}
                            hasEditAuth={hasEditAuth}
                            onRulesChange={handleRulesChange}
                          />
                          <MinusCircleFilled
                            className={cx(
                              'ml-base h-[32px] text-lg',
                              fields.length > 1 ? 'visible' : 'invisible',
                              hasEditAuth
                                ? DELETE_ICON_CLASS
                                : DISABLED_ICON_CLASS,
                            )}
                            onClick={() => handleDeleteRules(item.name)}
                          />
                        </Flex>
                      );
                    })}
                  </>
                )}
              </Form.List>
            </Flex>
          </Spin>
        </Flex>
      </Form>
    </Flex>
  );
};

export default BillsProcessingRules;
