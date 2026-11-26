// app.js
const config = require('./config.js');

App({
  globalData: {
    userInfo: null,
    isLogin: false,
    // 接口地址统一放在 config.js 里，换机器只改那一行
    apiBase: config.API_BASE
  },

  onLaunch() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
      this.globalData.isLogin = true;
    }
  },

  login(userInfo) {
    this.globalData.userInfo = userInfo;
    this.globalData.isLogin = true;
    wx.setStorageSync('userInfo', userInfo);
  },

  logout() {
    this.globalData.userInfo = null;
    this.globalData.isLogin = false;
    wx.removeStorageSync('userInfo');
  }
});
