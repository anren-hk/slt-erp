export const douYinUrlConfig = {
  /** 合规自检工具 */
  complianceTool:
    'https://fxg.jinritemai.com/ffa/content/inspect-tool?btm_ppre=a2427.b08003.c938398.d63429&btm_pre=a2427.b90384.c06058.d0&btm_show_id=709430f4-4f26-47d8-8c6e-beb1ae39dea2',
  /** 商品发布规范 */
  publishSpecification:
    'https://school.jinritemai.com/doudian/web/article/101800?from=shop_article&btm_ppre=a2427.b08003.c938398.d63429&btm_pre=a2427.b90384.c06058.d0&btm_show_id=709430f4-4f26-47d8-8c6e-beb1ae39dea2',
  /** 新建标品 */
  createSpu:
    'https://fxg.jinritemai.com/ffa/g/spu-record?type=create&btm_ppre=a2427.b90384.c18430.d0&btm_pre=a2427.b54596.c0.d0&btm_show_id=be0faa0f-d770-4e83-a083-8c7183faa59c',
};

export const taoBaoUrlConfig = {
  /** 商品合规工具 */
  complianceTool:
    'https://ss.taobao.com/app?spm=5144.14115934.0.0.546etAvdtAvd8t#/materialTest',
  /** 商品发布规范 */
  publishSpecification:
    'https://market.m.taobao.com/app/qn/toutiao-new/index-pc.html?spm=a213gs.26037848.0.0.548b4831Oh2Y66#/detail/10682439?_k=rkwe5f',
  /** 境外出版物代购类商品或服务属平台禁止发布的信息 */
  forbiddenInfo:
    'https://rulechannel.taobao.com/?type=detail&ruleId=1077&cId=385&spm=a213gs.26037848.0.0.548b4831Oh2Y66#/rule/detail?ruleId=1077&cId=385&spm=a213gs.26037848.0.0.548b4831Oh2Y66',
};

export const kwaiUrlConfig = {
  /** 违禁词典 */
  forbiddenWords:
    'https://university.kwaixiaodian.com/kwaishop/courseDetail?courseId=7087c0d5ce9b4909a1482e27064e3510&layoutType=4',
  /** 7天无理由退货规则 */
  sevenDayNoReasonReturnRule:
    'https://edu.kwaixiaodian.com/rule/web/detail?id=nFGDJkZ2Pu',
};

export const xiaoHongShuUrlConfig = {
  /** 商品标题完整规则 */
  goodsTitleRule:
    'https://school.xiaohongshu.com/rule/detail/61cb74a60000000000000000/61e8db7316a4f800166cbe34?jumpFrom=ark&from=ark-login',
};

export const weiXinUrlConfig = {
  /** 7天无理由规则 */
  sevenDayNoReasonReturnRule:
    'https://store.weixin.qq.com/chengzhang/webdoc/wiki/1028/c603b590b41dc923/growth_center_rule_for_store?source=6&sourceType=4',
};

export const tmallUrlConfig = {
  /** 新建标品 */
  newProductPublish:
    'https://spu.taobao.com/category/publish.htm?providerId=0h',
  /** 关于图书类目商品发布升级的公告 */
  upgradeNotice:
    'https://helpcenter.tmall.com/servicehall/knowledge_detail?kwdContentId=658293829347293184&spm=service_hall.25037275.shcLibrary_lcork9x3.658293829347293184&hcSessionId=300-1280-61d5d2c4-4468-426f-96f4-50e719a8c552#1000112411,1000123625',
  /** 图书发品操作手册 */
  upgradeManual:
    'https://helpcenter.tmall.com/servicehall/knowledge_detail?kwdContentId=660990033722086400&searchKey=a8767bf5c57843a193e32c08959809201&source=6&spm=service_hall.25037264.shcSearchResult_ku55bvc3.660990033722086400&hcSessionId=3-1280-b0fc7511-3cdb-4f7b-a948-56427241446e',
};

export const taoBaoFieldsMap = [
  {
    name: 'ISBN编号',
    platformField: 'p-1636953',
    outerField: 'isbn',
  },
  {
    name: '书名',
    platformField: 'p-2043183',
    outerField: 'bookName',
  },
  {
    name: '定价',
    platformField: 'p-46398806',
    outerField: 'price',
  },
  {
    name: '出版社名称',
    platformField: 'p-122216620',
    outerField: 'publisherName',
  },
  {
    name: '出版时间',
    platformField: 'p-231236266',
    outerField: 'publishDate',
  },
  {
    name: '作者',
    platformField: 'p-2043189',
    outerField: 'author',
  },
  {
    name: '副书名',
    platformField: 'p-46602357',
    outerField: 'subtitle',
  },
  {
    name: '开本',
    platformField: 'p-122216357',
    outerField: 'format',
  },
  {
    name: '是否套装',
    platformField: 'p-122216545',
    outerField: 'isVolume',
  },
  {
    name: '装帧类型',
    platformField: 'p-122216621',
    outerField: 'bindingName',
  },
  {
    name: '页数',
    platformField: 'p-218122202',
    outerField: 'pageCount',
  },
];

export const tmallFieldsMap = [
  {
    name: '页数',
    platformField: 'prop_218122202',
    outerField: 'pageCount',
  },
  {
    name: '用纸类型',
    platformField: 'prop_217554838',
    outerField: 'paperTypeName',
  },
  {
    name: '作者',
    platformField: 'prop_46412378',
    outerField: 'author',
  },
];

export const douYinFieldsMap = [
  {
    name: '副书名',
    platformField: '2950',
    outerField: 'subtitle',
  },
  {
    name: '装帧类型',
    platformField: '2208',
    outerField: 'bindingName',
  },
  {
    name: '版次',
    platformField: '4048',
    outerField: 'edition',
  },
  {
    name: '印次',
    platformField: '4049',
    outerField: 'impression',
  },
];

export const pddFieldsMap = [
  {
    name: 'ISBN编号',
    platformField: '425',
    outerField: 'isbn',
  },
  {
    name: '书名',
    platformField: '876',
    outerField: 'bookName',
  },
  {
    name: '页数',
    platformField: '692',
    outerField: 'pageCount',
  },
  {
    name: '是否套装',
    platformField: '878',
    outerField: 'isVolume',
  },
  {
    name: '定价',
    platformField: '879',
    outerField: 'price',
  },
  {
    name: '出版社名称',
    platformField: '880',
    outerField: 'publisherName',
  },
  {
    name: '出版时间',
    platformField: '881',
    outerField: 'publishDate',
  },
  {
    name: '作者',
    platformField: '882',
    outerField: 'author',
  },
  {
    name: '装帧类型',
    platformField: '888',
    outerField: 'bindingName',
  },
];

export const xhsFieldsMap = [
  {
    platformField: '书名',
    outerField: 'bookName',
  },
  {
    platformField: '作者',
    outerField: 'author',
  },
  {
    platformField: '开本',
    outerField: 'format',
  },
  {
    platformField: 'ISBN编号',
    outerField: 'isbn',
  },
  {
    platformField: '出版社名称',
    outerField: 'publisherName',
  },
  {
    platformField: '出版时间',
    outerField: 'publishDate',
  },
  {
    platformField: '是否套装',
    outerField: 'isVolume',
  },
];

export const jdFieldsMap = [
  {
    platformName: 'ISBN',
    outerField: 'isbn',
  },
  {
    platformName: '版次',
    outerField: 'edition',
  },
  {
    platformName: '出版社',
    outerField: 'publisherName',
  },
  {
    platformName: '著者',
    outerField: 'author',
  },
  {
    platformName: '标准书名',
    outerField: 'bookName',
  },
  {
    platformName: '出版时间',
    outerField: 'publishDate',
  },
  {
    platformName: '中图法分类号',
    outerField: 'chinaCategoryId',
  },
  {
    platformName: '开本',
    outerField: 'format',
  },
  {
    platformName: '页数',
    outerField: 'pageCount',
  },
  {
    platformName: '字数',
    outerField: 'wordCount',
  },
  {
    platformName: '印刷时间',
    outerField: 'printTime',
  },
  {
    platformName: '印次',
    outerField: 'impression',
  },
];

export const kwaiFieldsMap = [
  {
    name: '出版社名称',
    platformField: 3994,
    outerField: 'publisherName',
  },
  {
    name: '是否套装',
    platformField: 3992,
    outerField: 'isVolume',
  },
  {
    name: '开本',
    platformField: 3991,
    outerField: 'format',
  },
  {
    name: '定价',
    platformField: 3990,
    outerField: 'price',
  },
  {
    name: '作者',
    platformField: 3989,
    outerField: 'author',
  },
  {
    name: 'ISBN编号',
    platformField: 3762,
    outerField: 'isbn',
  },
  {
    name: '书名',
    platformField: 3988,
    outerField: 'bookName',
  },
  {
    name: '出版时间',
    platformField: 7230,
    outerField: 'publishDate',
  },
  {
    name: '装帧类型',
    platformField: 155634,
    outerField: 'bindingName',
  },
  {
    name: '页数',
    platformField: 4239,
    outerField: 'pageCount',
  },
  {
    name: '字数',
    platformField: 2686,
    outerField: 'wordCount',
  },
];

export const weiXinFieldsMap = [
  {
    platformField: '出版社名称',
    outerField: 'publisherName',
  },
  {
    platformField: '是否套装',
    outerField: 'isVolume',
  },
  {
    platformField: 'ISBN版号/CN刊号',
    outerField: 'isbn',
  },
  {
    platformField: '书名',
    outerField: 'bookName',
  },
];

/**
 * 微信支持的特殊字符
 */
export const weiXinSpecialChars =
  '`·~～!@#$%^&()！@#￥%……&*（）-_——=+[]\\【】、{} \\|｜;\'；’:"： ‘“”,./，。、<>?《》？\\u00A0\\u0020\\u3000';
