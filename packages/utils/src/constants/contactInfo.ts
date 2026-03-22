import { ContactInfoType } from './enum';

/** 技术服务和商务合作的联系方式 */
export const contactInfo = {
  [ContactInfoType['技术服务']]: [
    {
      contactName: '彩电',
      phone: '13594137735',
    },
  ],
  [ContactInfoType['商务合作']]: [
    {
      contactName: '琥珀',
      phone: '18701033669',
    },
    {
      contactName: '凯森',
      phone: '17311443011',
    },
  ],
};
