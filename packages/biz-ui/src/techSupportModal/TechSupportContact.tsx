import { Image } from '@slt/base-ui';
import clsx from 'clsx';
import { techSupportContactInfo } from './constants';

export enum ContactType {
  Business = '商务',
  TechSupport = '技术支持',
}

type Props = {
  /** 联系人 */
  contactType?: ContactType;
  className?: string;
};

export const TechSupportContact = (props: Props) => {
  const { contactType = ContactType.TechSupport, className } = props;

  const contactInfo = techSupportContactInfo[contactType];

  return (
    <div
      className={clsx(className, 'flex flex-col items-center justify-start')}
    >
      <Image
        className="mb-base mt-md !h-[158px] !w-[158px]"
        src={contactInfo.qrCode}
        alt=""
      />
      <div className="text-[16px]">
        {/* <PhoneOutlined className="mb-xss rotate-90" /> */}
        电话：{contactInfo.tel}
      </div>
    </div>
  );
};
