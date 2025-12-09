const isMobile = (eventType) => {
  if (eventType) {
    return eventType.includes('mobile.');
  }
  //上記で動かなかったときのための保険が以下
  return  cybozu.data.IS_MOBILE_DEVICE; //グローバル変数の"cybozu"に情報がある
};

