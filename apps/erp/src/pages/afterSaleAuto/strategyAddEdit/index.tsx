import { Button, ConfigForm, Flex, Spin, Typography, Form } from '@slt/base-ui';
import { useStrategyAddEdit } from './useStrategyAddEdit';
import { useFormConfig } from './components/inWarehouseAutoBack/useFormConfig';
import { useStyles } from './styles';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckInfoModal } from './components/checkInfoModal/CheckInfoModal';

const StrategyAddEdit = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const types = searchParams.get('type');
  const {
    modal,
    type,
    shopTypeList,
    detailLoading,
    form,
    updateShopList,
    isCheckLoading,
    isAddLoading,
    isEditLoading,
    visible,
    handleSave,
    handleCancel,
    selectedCondition,
    detailInfo,
    getDetail,
    getSelectedCondition,
    getShopTypeList,
    closeCheckInfoModal,
  } = useStrategyAddEdit({
    id,
    type: types,
  });
  useEffect(() => {
    if (id) {
      getDetail(id);
    } else if (!id) {
      getSelectedCondition();
    }

    getShopTypeList();
  }, [id]);
  const { getInventoryBaseInfoConfigs } = useFormConfig({
    form,
    selectedCondition,
    updateShopList,
  });
  const { styles } = useStyles();

  return (
    <Spin spinning={detailLoading}>
      <Flex vertical className="h-full">
        <Flex justify="start" gap={8} className="z-50 bg-white px-base py-xs">
          <Typography.Text className="text-lg font-strong">
            {modal.title}-{modal.module}
          </Typography.Text>
        </Flex>

        <div className={styles.container}>
          {(modal?.type === 'edit' && detailInfo !== null) ||
          modal?.type === 'add' ? (
            <Form
              enableUnsavedWarning
              labelWidth={150}
              form={form}
              className={styles.form}
              id="strategyAddEditForm"
            >
              <ConfigForm
                list={getInventoryBaseInfoConfigs({
                  shopTypeList,
                })}
                isShowAll
                proportion={1}
              />
            </Form>
          ) : null}
        </div>

        <Flex
          justify="end"
          gap={8}
          align="center"
          className={styles.fixedBottom}
        >
          <Button size="large" onClick={handleCancel}>
            取消
          </Button>
          <Button
            type="primary"
            size="large"
            loading={isCheckLoading || isAddLoading || isEditLoading}
            onClick={handleSave}
          >
            保存
          </Button>
        </Flex>
        <CheckInfoModal visible={visible} onCancel={closeCheckInfoModal} />
      </Flex>
    </Spin>
  );
};

export default () => <StrategyAddEdit />;
