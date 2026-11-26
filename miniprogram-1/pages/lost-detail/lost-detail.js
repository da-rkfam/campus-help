// pages/lost-detail/lost-detail.js
const { request } = require('../../utils/request.js');
const app = getApp();

Page({
  data: {
    item: null,
    loading: true,
    currentUser: null
  },

  onLoad(options) {
    const id = options.id;
    if (id) {
      this.loadDetail(id);
    }
    this.setData({ currentUser: app.globalData.userInfo });
  },

  onShow() {
    this.setData({ currentUser: app.globalData.userInfo });
  },

  async loadDetail(id) {
    this.setData({ loading: true });
    try {
      const res = await request(`?action=lost&id=${id}`);
      this.setData({ item: res.lostItem, loading: false });
    } catch (err) {
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  async applyComplete() {
    if (!app.globalData.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }

    wx.showModal({
      title: '确认',
      content: '确定申请解决吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '提交中...' });
          try {
            await request('?action=completeLost', 'POST', {
              lost_id: this.data.item.id,
              helper_id: app.globalData.userInfo.id,
              helper_name: app.globalData.userInfo.name
            });
            wx.hideLoading();
            wx.showToast({ title: '申请成功' });
            setTimeout(() => {
              this.loadDetail(this.data.item.id);
            }, 1500);
          } catch (err) {
            wx.hideLoading();
            wx.showToast({ title: '申请失败', icon: 'none' });
          }
        }
      }
    });
  },

  async confirmComplete(e) {
    const accept = e.currentTarget.dataset.accept;
    wx.showModal({
      title: '确认',
      content: accept ? '确定解决吗？' : '确定拒绝吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '提交中...' });
          try {
            const result = await request('?action=confirmLostComplete', 'POST', {
              lost_id: this.data.item.id,
              accept: accept
            });
            wx.hideLoading();
            wx.showToast({ title: result.message });
            setTimeout(() => {
              this.loadDetail(this.data.item.id);
            }, 1500);
          } catch (err) {
            wx.hideLoading();
            wx.showToast({ title: '操作失败', icon: 'none' });
          }
        }
      }
    });
  }
});