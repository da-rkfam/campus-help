// pages/index/index.js
const app = getApp();

Page({
  data: {
    stats: [
      { label: '进行中任务', value: 0 },
      { label: '失物信息', value: 0 },
      { label: '二手物品', value: 0 },
      { label: '注册用户', value: 0 }
    ],
    tasks: [],
    lost: [],
    secondhand: [],
    study: [],
    showPublishMenu: false
  },

  onLoad() {
    this.loadStats();
    this.loadTasks();
    this.loadLost();
    this.loadSecondhand();
    this.loadStudy();
  },

  onShow() {
    this.loadStats();
    this.loadTasks();
    this.loadLost();
    this.loadSecondhand();
    this.loadStudy();
  },

  // 加载统计数据
  loadStats() {
    wx.request({
      url: app.globalData.apiBase + '?action=stats',
      method: 'GET',
      success: (res) => {
        if (res.data.success) {
          this.setData({
            stats: [
              { label: '进行中任务', value: res.data.stats.taskCount },
              { label: '失物信息', value: res.data.stats.lostCount },
              { label: '二手物品', value: res.data.stats.secondhandCount },
              { label: '注册用户', value: res.data.stats.userCount }
            ]
          });
        }
      },
      fail: (err) => {
        console.error('加载统计失败:', err);
      }
    });
  },

  // 加载任务
  loadTasks() {
    wx.request({
      url: app.globalData.apiBase + '?action=tasks',
      method: 'GET',
      success: (res) => {
        if (res.data.success) {
          this.setData({ tasks: res.data.tasks.slice(0, 3) });
        }
      },
      fail: (err) => {
        console.error('加载任务失败:', err);
      }
    });
  },

  // 加载失物
  loadLost() {
    wx.request({
      url: app.globalData.apiBase + '?action=lost',
      method: 'GET',
      success: (res) => {
        if (res.data.success) {
          this.setData({ lost: res.data.lostItems.slice(0, 5) });
        }
      },
      fail: (err) => {
        console.error('加载失物失败:', err);
      }
    });
  },

  // 加载二手
  loadSecondhand() {
    wx.request({
      url: app.globalData.apiBase + '?action=secondhand',
      method: 'GET',
      success: (res) => {
        if (res.data.success) {
          this.setData({ secondhand: res.data.secondhandItems.slice(0, 5) });
        }
      },
      fail: (err) => {
        console.error('加载二手失败:', err);
      }
    });
  },

  // 加载学习小组
  loadStudy() {
    wx.request({
      url: app.globalData.apiBase + '?action=study',
      method: 'GET',
      success: (res) => {
        if (res.data.success) {
          this.setData({ study: (res.data.studyGroups || []).slice(0, 3) });
        }
      },
      fail: (err) => {
        console.error('加载小组失败:', err);
      }
    });
  },

  // 搜索跳转
  goToSearch() {
    wx.navigateTo({ url: '/pages/tasks/tasks' });
  },

  // 跳转任务列表
  goToTasks() {
    wx.switchTab({ url: '/pages/tasks/tasks' });
  },

  // 跳转失物列表
  goToLost() {
    wx.switchTab({ url: '/pages/lost/lost' });
  },

  // 跳转二手列表
  goToSecondhand() {
    wx.switchTab({ url: '/pages/secondhand/secondhand' });
  },

  // 跳转学习小组
  goToStudy() {
    wx.navigateTo({ url: '/pages/study/study' });
  },

  // 显示发布菜单
  showPublishMenu() {
    this.setData({ showPublishMenu: true });
  },

  // 隐藏发布菜单
  hidePublishMenu() {
    this.setData({ showPublishMenu: false });
  },

  // 执行发布跳转
  doPublish(e) {
    const type = e.currentTarget.dataset.type;
    this.hidePublishMenu();
    
    if (!app.globalData.isLogin || !app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/login/login' });
      }, 1500);
      return;
    }
    
    wx.navigateTo({ url: `/pages/publish/publish?type=${type}` });
  },

  // 跳转任务详情
  goToTaskDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/task-detail/task-detail?id=${id}` });
  },

  // 跳转失物详情
  goToLostDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/lost-detail/lost-detail?id=${id}` });
  },

  // 跳转二手详情
  goToSecondhandDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/secondhand-detail/secondhand-detail?id=${id}` });
  },

  // 跳转小组详情
  goToStudyDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/study-detail/study-detail?id=${id}` });
  }
});