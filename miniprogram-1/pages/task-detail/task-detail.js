// pages/task-detail/task-detail.js
const app = getApp();

Page({
  data: {
    task: null,
    loading: true,
    currentUser: null
  },

  onLoad(options) {
    console.log('task-detail onLoad, id:', options.id);
    const id = options.id;
    if (id) {
      this.loadTaskDetail(id);
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' });
      this.setData({ loading: false });
    }
    this.setData({ currentUser: app.globalData.userInfo });
  },

  onShow() {
    this.setData({ currentUser: app.globalData.userInfo });
  },

  async loadTaskDetail(id) {
    this.setData({ loading: true });
    
    try {
      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: app.globalData.apiBase + '?action=tasks&id=' + id,
          method: 'GET',
          success: (res) => {
            console.log('任务详情响应:', res.data);
            if (res.data.success) {
              resolve(res.data);
            } else {
              reject(res.data);
            }
          },
          fail: reject
        });
      });
      
      this.setData({ task: res.task, loading: false });
      console.log('任务详情加载成功:', res.task);
    } catch (err) {
      console.error('加载任务详情失败:', err);
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  // 申请完成任务
  applyComplete() {
    if (!app.globalData.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }

    wx.showModal({
      title: '确认',
      content: '确定申请完成任务吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '提交中...' });
          try {
            const result = await new Promise((resolve, reject) => {
              wx.request({
                url: app.globalData.apiBase + '?action=completeTask',
                method: 'POST',
                header: { 'Content-Type': 'application/json' },
                data: {
                  task_id: this.data.task.id,
                  helper_id: app.globalData.userInfo.id,
                  helper_name: app.globalData.userInfo.name
                },
                success: (res) => {
                  if (res.data.success) resolve(res.data);
                  else reject(res.data);
                },
                fail: reject
              });
            });
            wx.hideLoading();
            wx.showToast({ title: result.message });
            setTimeout(() => {
              this.loadTaskDetail(this.data.task.id);
            }, 1500);
          } catch (err) {
            wx.hideLoading();
            wx.showToast({ title: '申请失败', icon: 'none' });
          }
        }
      }
    });
  },

  // 确认完成任务（发布者）
  confirmComplete(e) {
    const accept = e.currentTarget.dataset.accept;
    wx.showModal({
      title: '确认',
      content: accept ? '确定完成任务吗？' : '确定拒绝完成申请吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '提交中...' });
          try {
            const result = await new Promise((resolve, reject) => {
              wx.request({
                url: app.globalData.apiBase + '?action=confirmComplete',
                method: 'POST',
                header: { 'Content-Type': 'application/json' },
                data: {
                  task_id: this.data.task.id,
                  accept: accept
                },
                success: (res) => {
                  if (res.data.success) resolve(res.data);
                  else reject(res.data);
                },
                fail: reject
              });
            });
            wx.hideLoading();
            wx.showToast({ title: result.message });
            setTimeout(() => {
              this.loadTaskDetail(this.data.task.id);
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