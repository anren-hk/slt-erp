import { useCallback, useEffect, useState } from 'react';
import type { SelectProps } from '@slt/base-ui';
import { Select } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { NetSiteDTO, QueryNetSiteListParams } from '@slt/services';
import { tmsQueryNetSiteList } from '@slt/services';

const Option = Select.Option;

type Props = {
  /**用户物流ID */
  userLogisticsId?: string;
  /**面单渠道编码 */
  channelNo?: string | null;
  /**授权店铺ID */
  shopId?: string;
} & SelectProps;

export const NetSiteSelect = (props: Props) => {
  const { userLogisticsId, channelNo, shopId, ...rest } = props;

  const [dataSource, setDataSource] = useState<NetSiteDTO[]>([]);

  const { mutate: queryNetSiteList } = useMutation(tmsQueryNetSiteList);

  const getNetSiteList = useCallback(async (params: QueryNetSiteListParams) => {
    const res = await queryNetSiteList(params);
    if (res.success && res.data) {
      setDataSource(res.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (userLogisticsId && channelNo && shopId) {
      getNetSiteList({ userLogisticsId, channelNo, shopId });
    } else {
      setDataSource([]);
    }
  }, [userLogisticsId, channelNo, shopId, getNetSiteList]);

  const renderOption = useCallback(() => {
    return dataSource?.map((item) => {
      const {
        addressMd5,
        netSiteName = '',
        netSiteCode = '',
        platSender,
        residue = 0,
        residueLimit,
        netSiteInfo = '',
        monthlyCard = '',
      } = item || {};
      const {
        province = '',
        city = '',
        area = '',
        detailAddress = '',
      } = platSender || {};
      const address = `${province}${city}${area}${detailAddress}`;

      let netSiteText = '';
      if (netSiteName || netSiteCode) {
        netSiteText = `（${netSiteName} ${netSiteCode}）`;
      } else if (monthlyCard) {
        netSiteText = `（${monthlyCard}）`;
      }

      const residueText = `剩余单量：${residueLimit ? residue : '无限制'}`;

      return (
        <Option
          key={netSiteCode}
          value={JSON.stringify({
            netSiteCode,
            netSiteName,
            addressMd5,
            platSender,
            netSiteInfo,
          })}
        >
          <span title={`${address}${netSiteText}${residueText}`}>
            {address}
            {netSiteText}
            <span className="ml-xxs text-green-6">{residueText}</span>
          </span>
        </Option>
      );
    });
  }, [dataSource]);

  return (
    <Select
      {...rest}
      placeholder="请选择选择网点"
      labelInValue
      allowClear
      showSearch
      filterOption={(input: string, option: any) => {
        return ((option?.title || option?.children?.props?.title) ?? '')
          .toLowerCase()
          .includes(input.toLowerCase());
      }}
    >
      {renderOption()}
    </Select>
  );
};
