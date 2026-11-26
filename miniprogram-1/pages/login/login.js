// pages/login/login.js
const app = getApp();

Page({
  data: {
    isRegister: false,
    username: '',
    password: '',
    regUsername: '',
    regPassword: '',
    regConfirmPassword: '',
    regName: '',
    regStudentId: '',
    regPhone: ''
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  onRegUsernameInput(e) {
    this.setData({ regUsername: e.detail.value });
  },

  onRegPasswordInput(e) {
    this.setData({ regPassword: e.detail.value });
  },

  onRegConfirmInput(e) {
    this.setData({ regConfirmPassword: e.detail.value });
  },

  onRegNameInput(e) {
    this.setData({ regName: e.detail.value });
  },

  onRegStudentIdInput(e) {
    this.setData({ regStudentId: e.detail.value });
  },

  onRegPhoneInput(e) {
    this.setData({ regPhone: e.detail.value });
  },

  switchMode() {
    this.setData({ isRegister: !this.data.isRegister });
  },

  doLogin() {
    const { username, password } = this.data;
    
    if (!username || !password) {
      wx.showToast({ title: '请填写用户名和密码', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '登录中...' });

    wx.request({
      url: app.globalData.apiBase + '?action=login',
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: { username, password },
      success: (res) => {
        wx.hideLoading();
        console.log('登录响应:', res.data);
        
        if (res.data.success) {
          app.login(res.data.user);
          wx.showToast({ title: '登录成功' });
          setTimeout(() => {
            wx.switchTab({ url: '/pages/index/index' });
          }, 1500);
        } else {
          wx.showToast({ title: res.data.message || '登录失败', icon: 'none' });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('登录请求失败:', err);
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  doRegister() {
    const { regUsername, regPassword, regConfirmPassword, regName, regStudentId, regPhone } = this.data;
    
    if (!regUsername || !regName || !regStudentId || !regPassword) {
      wx.showToast({ title: '请填写必填项', icon: 'none' });
      return;
    }

    if (regPassword !== regConfirmPassword) {
      wx.showToast({ title: '两次密码不一致', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '注册中...' });

    wx.request({
      url: app.globalData.apiBase + '?action=register',
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: {
        username: regUsername,
        password: regPassword,
        name: regName,
        studentId: regStudentId,
        phone: regPhone,
        email: regUsername + '@campus.com'
      },
      success: (res) => {
        wx.hideLoading();
        console.log('注册响应:', res.data);
        
        if (res.data.success) {
          wx.showToast({ title: '注册成功，请登录' });
          this.setData({ isRegister: false });
          // 清空注册表单
          this.setData({
            regUsername: '',
            regPassword: '',
            regConfirmPassword: '',
            regName: '',
            regStudentId: '',
            regPhone: ''
          });
        } else {
          wx.showToast({ title: res.data.message || '注册失败', icon: 'none' });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('注册请求失败:', err);
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  }
});