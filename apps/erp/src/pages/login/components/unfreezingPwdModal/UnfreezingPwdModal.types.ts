export type UnfreezingPwdModalProps = {
  loginName?: string;
};

export type UnfreezingPwdModalRef = {
  setOpen: (value: boolean) => void;
};

export type UnfreezingPwdFormValues = {
  mobile: string;
  smsCode: string;
};
