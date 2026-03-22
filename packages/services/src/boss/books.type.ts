/**
 * ApproveOperateRequest
 */
export type ApproveOperateParams = {
  /**
   * 审核意见-驳回必传
   */
  auditReason?: string;
  /**
   * 图书ID
   */
  bookId?: number;
  /**
   * 审核状态
   */
  status?: number;
};

export interface BooksVO {
  /**
   * 审核不通过原因
   */
  auditReason?: string;
  /**
   * 作者名称，限制50个字符，非必填
   */
  author?: string;
  /**
   * 作者介绍，文本类型，限制5000字符，非必填
   */
  authorIntro?: string;
  /**
   * 获奖信息，多行文本，限制5000字符
   */
  awardInfo?: string;
  /**
   * 装帧形式，选择项，非必填 取表
   */
  bindingId?: number;
  /**
   * 装帧形式，选择项，非必填 取表
   */
  bindingName?: string;
  /**
   * 图书类别，表示书籍所属分类ID，非必填
   */
  bookCategoryId?: number;
  /**
   * 图书类别名称，表示书籍所属分类名称，非必填
   */
  bookCategoryName?: string;
  /**
   * 图书名称，限制50个字符
   */
  bookName?: string;
  /**
   * 图书附件媒体
   */
  booksMaterialList?: BooksMaterialVO[];
  /**
   * 分册内容
   */
  booksVolumeList?: BooksVolumeVO[];
  /**
   * 目录，多行文本，限制5000字符
   */
  catalog?: string;
  /**
   * 中国分类号，限制10个字符，非必填
   */
  chinaCategoryId?: string;
  /**
   * 图书的编目数据（CIP），限制50个字符，非必填
   */
  cip?: string;
  /**
   * 内容介绍，文本类型，限制5000字符，非必填
   */
  contentIntro?: string;
  /**
   * 创建人ID
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 版次，整数类型，非必填
   */
  edition?: number;
  /**
   * 编辑推荐，多行文本，限制5000字符
   */
  editorRecommendation?: string;
  /**
   * 开本，非必填
   */
  format?: string;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 更新时间
   */
  gmtModified?: string;
  /**
   * 自增的主键，唯一标识每本书
   */
  id: string;
  /**
   * 印次，整数类型，非必填
   */
  impression?: number;
  /**
   * 图书的国际标准书号，唯一标识每本书
   */
  isbn: string;
  /**
   * 是否分册，布尔值：1表示是，0表示否
   */
  isVolume?: number;
  /**
   * 语言，非必填
   */
  language?: string;
  /**
   * 媒体评论，多行文本，限制5000字符
   */
  mediaReview?: string;
  /**
   * 修改人ID
   */
  modifiedUserId?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 页数，整数，非必填
   */
  pageCount?: number;
  /**
   * 用纸规格，长、宽为整数类型，非必填
   */
  paperSpecificationLength?: number;
  /**
   * 用纸规格，长、宽为整数类型，非必填
   */
  paperSpecificationWidth?: number;
  /**
   * 用纸类型 ID
   */
  paperTypeId?: number;
  /**
   * 用纸类型，非必填，选择项
   */
  paperTypeName?: string;
  /**
   * 图书的定价，使用2位小数的精度
   */
  price?: number;
  /**
   * 价格说明，多行文本，限制5000字符
   */
  priceDescription?: string;
  /**
   * 印张，保留2位小数
   */
  printCount?: number;
  /**
   * 印刷单位，限制50个字符，非必填
   */
  printingCompany?: string;
  /**
   * 印刷时间，格式为年-月，非必填
   */
  printTime?: string;
  /**
   * 成品尺寸，长、宽、高为整数类型，非必填
   */
  productHeight?: number;
  /**
   * 成品尺寸，长、宽、高为整数类型，非必填
   */
  productLength?: number;
  /**
   * 成品尺寸，长、宽、高为整数类型，非必填
   */
  productWidth?: number;
  /**
   * 图书的出版时间，格式为年-月
   */
  publishDate?: string;
  /**
   * 出版社ID
   */
  publisherId?: number;
  /**
   * 出版社名称，限制50个字符
   */
  publisherName?: string;
  /**
   * 发行单位，限制50个字符，非必填
   */
  publishingCompany?: string;
  /**
   * 审核id -后台-待审核数据使用
   */
  reviewId?: number;
  /**
   * 审核状态，1 审核通过 0 待审核 2驳回
   */
  status: number;
  /**
   * 副书名，限制50个字符，非必填
   */
  subtitle?: string;
  /**
   * 租户ID
   */
  tenantId?: string;
  traceId?: string;
  /**
   * 重量，保留3位小数，单位kg，非必填
   */
  weight?: number;
  /**
   * 字数，千字为单位，整数，非必填
   */
  wordCount?: number;
  mainImageList?: string[];
}

/**
 * 图书分册素材表(BooksMaterial)实体类
 *
 * BooksMaterialVO
 */
export interface BooksMaterialVO {
  /**
   * 图书id
   */
  booksId?: number;
  /**
   * 创建人ID
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 逻辑删除 0否 1是
   */
  delete?: number;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 更新时间
   */
  gmtModified?: string;
  /**
   * 自增的主键，唯一标识
   */
  id?: number;
  /**
   * 图片类型，1 图片 2 视频
   */
  materialType?: number;
  /**
   * 修改人ID
   */
  modifiedUserId?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 排序字段
   */
  sort?: number;
  /**
   * 租户ID
   */
  tenantId?: string;
  traceId?: string;
  /**
   * 商品图片
   */
  url?: string;
  /**
   * 链接类型 1-1主图、1-2附图、1-3透明图 1-4版权图 1-5详情图，2-1主图视频
   */
  urlType?: string;
}

/**
 * 图书分册表(BooksVolume)实体类VO
 *
 * BooksVolumeVO
 */
export interface BooksVolumeVO {
  /**
   * 图书id
   */
  booksId?: number;
  /**
   * 图书的国际标准书号，唯一标识每本书
   */
  booksIsbn?: string;
  /**
   * 创建人ID
   */
  createUserId?: number;
  /**
   * 创建人名称
   */
  createUserName?: string;
  /**
   * 逻辑删除 0否 1是
   */
  delete?: number;
  /**
   * 创建时间
   */
  gmtCreate?: string;
  /**
   * 更新时间
   */
  gmtModified?: string;
  /**
   * 自增的主键，唯一标识每本书
   */
  id: string;
  /**
   * 修改人ID
   */
  modifiedUserId?: number;
  /**
   * 修改人名称
   */
  modifiedUserName?: string;
  /**
   * 租户ID
   */
  tenantId?: string;
  traceId?: string;
  /**
   * 分册名称，限制50个字符，非必填
   */
  volumeName?: string;
  /**
   * 分册号，限制20个字符，非必填
   */
  volumeNo?: string;
}
