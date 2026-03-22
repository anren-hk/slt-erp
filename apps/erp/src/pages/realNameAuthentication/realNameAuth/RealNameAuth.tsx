import { CustomAnchor, Flex, useAnchor } from '@slt/base-ui';
import { AuthenticationContent } from '../components/authenticationContent/AuthenticationContent';
import { useMemo, useRef } from 'react';

const RealNameAuth = () => {
  const { getCurrentAnchor, onChange } = useAnchor();

  const containerRef = useRef<HTMLDivElement>(null);
  const anchorItems = useMemo(
    () => [
      {
        key: 'licenseInfo',
        href: '#licenseInfo',
        title: '上传执照',
      },
      {
        key: 'enterpriseInfo',
        href: '#enterpriseInfo',
        title: '企业基本信息',
      },
      {
        key: 'legalPersonInfo',
        href: '#legalPersonInfo',
        title: '法人信息',
      },
      {
        key: 'beneficiaryInfo',
        href: '#beneficiaryInfo',
        title: '受益人信息',
      },
      {
        key: 'depositAccount',
        href: '#depositAccount',
        title: '基本存款账户编号',
      },
    ],
    [],
  );

  return (
    <Flex className="h-full w-full overflow-hidden pb-[65px]">
      <CustomAnchor
        showRightBorder={false}
        items={anchorItems}
        getContainer={() => containerRef.current || document.body}
        getCurrentAnchor={getCurrentAnchor}
        onChange={onChange}
      />
      <Flex vertical flex={1} className="overflow-hidden">
        <AuthenticationContent containerRef={containerRef} />
      </Flex>
    </Flex>
  );
};

export default RealNameAuth;
