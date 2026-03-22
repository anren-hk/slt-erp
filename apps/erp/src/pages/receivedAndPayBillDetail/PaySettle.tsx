import React from 'react';
import { ReceivedAndPayBillDetail } from './ReceivedAndPayBillDetail';

const paySettle = () => {
  return <ReceivedAndPayBillDetail type="settle" isPay />;
};

export default paySettle;
