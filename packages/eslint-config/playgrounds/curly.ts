// 单行if等block-like表达式必须包裹花括号

const myBoo = true;
let myStr: string;
myStr = 'Yes';

// 单行
// 尝试删除花括号后执行fix
if (myBoo) {
  console.log('Yes');
} else {
  console.log('No');
}

// 多行
// 理论上为correct
if (myBoo) {
  console.log('Yes');
  console.log('Yes');
} else {
  console.log('No');
  console.log('No');
}
