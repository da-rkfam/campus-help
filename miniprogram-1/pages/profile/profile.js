// pages/profile/profile.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    myTasks: [],
    myLost: [],
    mySecondhand: [],
    myStudy: [],
    joinedStudy: [],
    activeTab: 0,
    stats: {
      taskCount: 0,
      lostCount: 0,
      secondhandCount: 0,
      studyCount: 0
    }
  },

  onShow() {
    if (app.globalData.isLogin && app.globalData.userInfo) {
      this.setData({ userInfo: app.globalData.userInfo });
      this.loadMyData();
    } else {
      this.setData({ userInfo: null });
    }
  },

  async loadMyData() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      const [tasksRes, lostRes, secondhandRes, studyRes] = await Promise.all([
        this.requestData('?action=tasks'),
        this.requestData('?action=lost'),
        this.requestData('?action=secondhand'),
        this.requestData('?action=study')
      ]);
      
      const myTasks = (tasksRes.tasks || []).filter(t => t.publisher_id === this.data.userInfo.id);
      const myLost = (lostRes.lostItems || []).filter(l => l.publisher_id === this.data.userInfo.id);
      const mySecondhand = (secondhandRes.secondhandItems || []).filter(s => s.seller_id === this.data.userInfo.id);
      const myStudy = (studyRes.studyGroups || []).filter(g => g.creator_id === this.data.userInfo.id);
      const joinedStudy = (studyRes.studyGroups || []).filter(g => 
        g.members && g.members.includes(this.data.userInfo.name) && g.creator_id !== this.data.userInfo.id
      );
      
      this.setData({
        myTasks, myLost, mySecondhand, myStudy, joinedStudy,
        stats: {
          taskCount: myTasks.length,
          lostCount: myLost.length,
          secondhandCount: mySecondhand.length,
          studyCount: myStudy.length
        }
      });
      wx.hideLoading();
    } catch (err) {
      wx.hideLoading();
      console.error('加载数据失败:', err);
    }
  },

  requestData(url) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: app.globalData.apiBase + url,
        method: 'GET',
        success: (res) => {
          if (res.data.success) resolve(res.data);
          else reject(res.data);
        },
        fail: reject
      });
    });
  },

  goToLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout();
          this.setData({ userInfo: null, myTasks: [], myLost: [], mySecondhand: [], myStudy: [], joinedStudy: [] });
          wx.showToast({ title: '已退出' });
        }
      }
    });
  },

  goToPublish() {
    wx.navigateTo({ url: '/pages/publish/publish?type=task' });
  },

  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ activeTab: parseInt(index) });
  },

  goToTaskDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/task-detail/task-detail?id=${id}` });
  },

  goToLostDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/lost-detail/lost-detail?id=${id}` });
  },

  goToSecondhandDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/secondhand-detail/secondhand-detail?id=${id}` });
  },

  goToStudyDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/study-detail/study-detail?id=${id}` });
  }
});