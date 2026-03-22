import {
  ConfigForm,
  Flex,
  Form,
  Partition,
  Button,
  Spin,
  CustomAnchor,
  useAnchor,
} from '@slt/base-ui';
import {
  accountConfigInfo,
  basicInfoConfig,
  contactInfoConfigs,
} from './formConfig';
import { useRef } from 'react';

import { usePublisherManagementInfo } from './usePublisherManagementInfo';
import { anchorItems } from './constants/anchorItem';

import { useStyles } from './PublisherManagementInfo.style';

type PublisherManagementInfoProps = {
  type: 'edit' | 'add';
};

const PublisherManagementInfo = (props: PublisherManagementInfoProps) => {
  const { type } = props;
  const containerRef = useRef<HTMLDivElement>(null);

  const { getCurrentAnchor, onChange } = useAnchor();
  const { styles } = useStyles();

  const {
    form,
    formData,
    isLoading,
    isMutating,
    disablePublisherInfo,
    handleSave,
    handleCancel,
  } = usePublisherManagementInfo({ type });

  return (
    <Flex vertical className={styles.rootContainer}>
      <Flex className={styles.container}>
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />

        <Flex
          ref={containerRef}
          vertical
          className={styles.formContainer}
          gap="middle"
        >
          <Spin spinning={isLoading}>
            <Form
              autoFocusField
              labelWidth={100}
              form={form}
              id="publisherManagementInfo"
              labelAlign="right"
              initialValues={formData}
              scrollToFirstError={{ block: 'center' }}
            >
              <Flex vertical gap={12}>
                <Partition title="基础信息">
                  <ConfigForm
                    gutter={32}
                    proportion={4}
                    isShowAll
                    list={basicInfoConfig(form, disablePublisherInfo)}
                  />
                </Partition>
                <Partition title="联系信息">
                  <ConfigForm
                    gutter={32}
                    proportion={4}
                    isShowAll
                    list={contactInfoConfigs}
                  />
                </Partition>
                <Partition title="账户信息">
                  <ConfigForm
                    gutter={32}
                    proportion={4}
                    isShowAll
                    list={accountConfigInfo}
                  />
                </Partition>
              </Flex>
              <Flex
                justify="end"
                gap={8}
                className="fixed bottom-0 left-[60px] right-0 border-t border-solid border-fill bg-white p-sm"
              >
                <Button onClick={handleCancel}>取消</Button>
                <Button
                  type="primary"
                  onClick={handleSave}
                  loading={isMutating}
                >
                  保存
                </Button>
              </Flex>
            </Form>
          </Spin>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default PublisherManagementInfo;
