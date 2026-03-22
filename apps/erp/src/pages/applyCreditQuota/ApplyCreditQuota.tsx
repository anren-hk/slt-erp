import {
  Button,
  Checkbox,
  Condition,
  CustomAnchor,
  Descriptions,
  Flex,
  Form,
  Partition,
  Select,
  Typography,
  Image,
  useAnchor,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { useMemo } from 'react';
import { useApplyCreditQuota } from './useApplyCreditQuota';
import { PersonSexEnum, PLACEHOLDER } from '@slt/utils';
import { settlementProtocolLink } from '../easyCasting/data';
import { ValidatePasswordModal } from '../accountCenter/components/validatePasswordModal/ValidatePasswordModal';
import { FinanceOperateResultModal } from '@/components/biz';

const useStyles = createStyles(({ css, token }) => {
  return {
    wrap: css`
      width: 100%;
      height: 100%;
      overflow: hidden;

      .ant-form {
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
    `,

    content_wrap: css`
      width: 100%;
      height: 100%;
      overflow: hidden;
    `,
  };
});

/** 易投流-申请授信额度 */
const ApplyCreditQuota = () => {
  const { styles } = useStyles();

  const {
    form,
    containerRef,
    shopList,
    enterpriseList,
    selectedShop,
    selectedEnterprise,
    getCreditShopDataLoading,
    getEnterpriseDataLoading,
    submitDisabled,
    validatePasswordModalRef,
    resultModalRef,
    isFirstApply,
    submitLoading,
    handleToShopManagement,
    handleToAccountCenter,
    handleClickClose,
    handleValuesChange,
    handleFinish,
    handleValidatePasswordSuccess,
    handleCancelSuccessModal,
    handleForgetPassword,
  } = useApplyCreditQuota();
  const {
    enterpriseLicenseCode,
    legalPersonCardFrontPic,
    legalPersonCardBackPic,
    legalPersonCardSignOrganization,
    legalPersonAddress,
    legalPersonCardExpirationStartDate,
    legalPersonCardExpirationEndDate,
    legalPersonSex,
    legalPersonCardNo,
    legalPersonRealName,
    enterpriseLicensePic,
    enterpriseLicenseContent,
    enterpriseLicenseAddress,
    enterpriseLicenseExpirationStartDate,
    enterpriseLicenseExpirationEndDate,
  } = selectedEnterprise || {};

  const { getCurrentAnchor, onChange } = useAnchor();

  const anchorItems = useMemo(
    () => [
      {
        key: 'shopInfo',
        href: '#shopInfo',
        title: '店铺信息',
      },
      {
        key: 'enterpriseInfo',
        href: '#enterpriseInfo',
        title: '企业信息',
      },
      {
        key: 'legalPersonInfo',
        href: '#legalPersonInfo',
        title: '法人信息',
      },
    ],
    [],
  );

  return (
    <>
      <Flex vertical className={styles.wrap}>
        <Form
          enableUnsavedWarning={false}
          form={form}
          requiredMark={false}
          onValuesChange={handleValuesChange}
          onFinish={handleFinish}
        >
          <Flex vertical className={styles.content_wrap}>
            <Flex flex={1} className="overflow-hidden">
              <CustomAnchor
                showRightBorder={false}
                items={anchorItems}
                getContainer={() => containerRef.current || document.body}
                getCurrentAnchor={getCurrentAnchor}
                onChange={onChange}
              />
              <Flex
                vertical
                flex={1}
                ref={containerRef}
                className="overflow-auto"
              >
                <Partition
                  id="shopInfo"
                  title="店铺信息"
                  className="mb-xs !py-base"
                >
                  <Form.Item
                    label="选择店铺"
                    name="shopId"
                    rules={[{ required: true, message: '请选择店铺' }]}
                  >
                    {shopList.length ? (
                      <Select
                        placeholder="请选择"
                        options={shopList}
                        fieldNames={{ label: 'shopName', value: 'shopId' }}
                        loading={getCreditShopDataLoading}
                        showSearch={false}
                        style={{ width: 380 }}
                      />
                    ) : (
                      <Flex>
                        <Typography.Text>暂无可用于申请的店铺</Typography.Text>
                        <Typography.Link
                          className="ml-xs"
                          onClick={handleToShopManagement}
                        >
                          {'去授权 >'}
                        </Typography.Link>
                      </Flex>
                    )}
                  </Form.Item>
                  <Condition visible={!!selectedShop}>
                    <Descriptions
                      items={[
                        {
                          key: '1',
                          label: '所属平台',
                          children: selectedShop?.platformTypeName,
                        },
                        {
                          key: '2',
                          label: '卖家账号',
                          children: selectedShop?.extShopId,
                        },
                        {
                          key: '3',
                          label: '授权到期时间',
                          children: selectedShop?.authExpireTime,
                        },
                      ]}
                    />
                  </Condition>
                </Partition>
                <Partition
                  id="enterpriseInfo"
                  title="企业信息"
                  titleJustify="flex-start"
                  className="mb-xs !py-base"
                  extraNode={
                    <Typography.Text type="danger">
                      *重要提示：请选择店铺直播/电商平台关联的企业信息
                    </Typography.Text>
                  }
                >
                  <Form.Item
                    label="选择企业"
                    name="enterpriseId"
                    rules={[{ required: true, message: '请选择企业' }]}
                  >
                    {enterpriseList.length ? (
                      <Select
                        placeholder="请选择"
                        options={enterpriseList}
                        fieldNames={{
                          label: 'payRealName',
                          value: 'payChannelMemberId',
                        }}
                        loading={getEnterpriseDataLoading}
                        style={{ width: 380 }}
                      />
                    ) : (
                      <Flex>
                        <Typography.Text>暂未实名认证 </Typography.Text>
                        <Typography.Link
                          className="ml-xs"
                          onClick={handleToAccountCenter}
                        >
                          {'去实名认证 >'}
                        </Typography.Link>
                      </Flex>
                    )}
                  </Form.Item>
                  <Condition visible={!!selectedEnterprise}>
                    <Descriptions
                      items={[
                        {
                          key: '1',
                          label: '营业执照号',
                          children: enterpriseLicenseCode,
                        },
                        {
                          key: '2',
                          label: '执照有效期',
                          children:
                            enterpriseLicenseExpirationStartDate &&
                            enterpriseLicenseExpirationEndDate
                              ? `${enterpriseLicenseExpirationStartDate} 至 ${enterpriseLicenseExpirationEndDate}`
                              : PLACEHOLDER,
                        },
                        {
                          key: '3',
                          label: '企业地址',
                          children: enterpriseLicenseAddress,
                        },
                        {
                          key: '4',
                          label: '经营范围',
                          children: enterpriseLicenseContent,
                          span: 3,
                        },
                        {
                          key: '5',
                          label: '营业执照照片',
                          children: (
                            <Image src={enterpriseLicensePic} width={120} />
                          ),
                          span: 3,
                        },
                      ]}
                    />
                  </Condition>
                </Partition>
                <Condition visible={!!selectedEnterprise}>
                  <Partition
                    id="legalPersonInfo"
                    title="法人信息"
                    className="flex-1 !py-base"
                  >
                    <Descriptions
                      items={[
                        {
                          key: '1',
                          label: '法人姓名',
                          children: legalPersonRealName,
                        },
                        {
                          key: '2',
                          label: '法人身份证号',
                          children: legalPersonCardNo,
                        },
                        {
                          key: '3',
                          label: '法人性别',
                          children: legalPersonSex,
                        },
                        {
                          key: '4',
                          label: '身份证有效期',
                          children:
                            legalPersonCardExpirationStartDate &&
                            legalPersonCardExpirationEndDate
                              ? `${legalPersonCardExpirationStartDate} 至 ${legalPersonCardExpirationEndDate}`
                              : PLACEHOLDER,
                        },
                        {
                          key: '5',
                          label: '签发机构',
                          children: legalPersonCardSignOrganization,
                        },
                        {
                          key: '6',
                          label: '法人地址',
                          children: legalPersonAddress,
                        },
                        {
                          key: '7',
                          label: '身份证照片',
                          children: (
                            <Flex gap={8}>
                              <Condition visible={!!legalPersonCardFrontPic}>
                                <Image
                                  width={120}
                                  src={legalPersonCardFrontPic}
                                />
                              </Condition>
                              <Condition visible={!!legalPersonCardBackPic}>
                                <Image
                                  src={legalPersonCardBackPic}
                                  width={120}
                                />
                              </Condition>
                            </Flex>
                          ),
                          span: 3,
                        },
                      ]}
                    />
                  </Partition>
                </Condition>
              </Flex>
            </Flex>
            <Flex
              align="center"
              justify="space-between"
              className="border-t border-solid border-fill bg-white px-base py-sm"
            >
              <Flex align="center">
                <Form.Item
                  name="agree"
                  valuePropName="checked"
                  style={{ marginBottom: 0 }}
                >
                  <Checkbox>勾选以代表同意</Checkbox>
                </Form.Item>
                <Typography.Link
                  target="_blank"
                  href={settlementProtocolLink.资金监管协议}
                >
                  《资金监管协议协议》
                </Typography.Link>
                <Typography.Link
                  target="_blank"
                  href={settlementProtocolLink.连带责任保证书}
                >
                  《连带责任保证书》
                </Typography.Link>
                <Typography.Link
                  target="_blank"
                  href={settlementProtocolLink.信息查询即使用授权委托书}
                >
                  《信息查询及使用授权委托书》
                </Typography.Link>
              </Flex>
              <Flex gap={8}>
                <Button size="large" onClick={handleClickClose}>
                  取消
                </Button>
                <Button
                  type="primary"
                  size="large"
                  disabled={submitDisabled}
                  loading={submitLoading}
                  onClick={() => form.submit()}
                >
                  提交
                </Button>
              </Flex>
            </Flex>
          </Flex>
        </Form>
      </Flex>

      <ValidatePasswordModal
        ref={validatePasswordModalRef}
        onValidateSuccess={handleValidatePasswordSuccess}
        onForgetPassword={handleForgetPassword}
      />

      <FinanceOperateResultModal
        ref={resultModalRef}
        title="提交结果"
        firstTips={{ success: `${isFirstApply ? '授信' : '提额'}提交成功` }}
        subTips={{ success: '审核通过后，系统会通知您' }}
        onClose={handleCancelSuccessModal}
      />
    </>
  );
};

export default ApplyCreditQuota;
