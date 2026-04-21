// 测试参数集中管理
// 每个功能模块独立一个命名导出，互不干扰。
// form   —— 页面上用户可编辑字段的默认值
// hidden —— 接口要求但页面不展示的固定/默认业务参数

export const payTestParams = {
  form: {
    goodsName: '测试商品',
    orderAmount: 100,
    payAmount: 100,
    respUrl: 'https://ibstest.allinpay.com/ystNotifyReceiver/testNotify'
  },
  hidden: {
    bizGoodsNo: 'bizGoodsNo123456',
    couponAmount: 0,
    extendInfos: {},
    extendParams: '',
    goodsType: '',
    payMode: { H5_CASHIER_VSP: { isHide: '1' } },
    promotionAmount: 0,
    reqsUrl: '',
    sepDetailSource: '',
    summary: '',
    txDistrictCode: '11',
    verifyType: ''
  }
}

export const queryTestParams = {
  form: {
    respTraceNum: ''
  },
  hidden: {
    extendInfos: {},
    oriTransDate: '',
    reqTraceNum: ''
  }
}

export const refundTestParams = {
  form: {
    orgRespTraceNum: '',
    orderAmount: 100
  },
  hidden: {
    extendInfos: {},
    extendParams: '',
    remark: '',
    summary: ''
  }
}
