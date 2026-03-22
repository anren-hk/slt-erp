import { Button, Flex, Form, Input, message } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { cloudWarehouseDockingSaveCloudWarehouseApplyOwner } from '@slt/services';
import { useState } from 'react';
import { ClaimOwner } from './ClaimOwner';

interface Props {
  value?: string;
  onChange?: (value: string) => void;
}

export const OwnerNoInput = (props: Props) => {
  const { value, onChange } = props;

  const form = Form.useFormInstance();
  const enable = Form.useWatch('enable', form);

  return (
    <Flex align="center">
      <Input
        placeholder="请输入货主编码"
        disabled
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
      />
      {!enable ? (
        <ClaimOwner
          trigger={
            <Button type="link" className="flex-none px-xxs">
              认领货主
            </Button>
          }
        />
      ) : null}
    </Flex>
  );
};
