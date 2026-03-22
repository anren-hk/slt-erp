// 测试switch & case必须包裹花括号

switch (myStr) {
  case 'Yes': {
    console.log('Yes');
    break;
  }
  case 'No': {
    console.log('No');
    break;
  }
  default: {
    console.log('Undefined');
  }
}
