// pages/publish/publish.js
const app = getApp();

Page({
  data: {
    type: 'task',
    title: '',
    description: '',
    location: '',
    // task 字段
    taskCategory: '带饭',
    reward: '',
    // secondhand 字段
    secondhandCategory: '教材',
    price: '',
    condition: '全新',
    // lost 字段
    lostType: '丢失',
    contact: '',
    // study 字段
    studyCategory: '考研',
    maxMembers: 10,
    // 选项列表
    taskCategories: ['带饭', '取快递', '学习', '其他'],
    secondhandCategories: ['教材', '交通工具', '电子产品', '生活用品', '其他'],
    studyCategories: ['考研', '高数', '英语', '编程', '其他'],
    lostTypes: ['丢失', '捡到'],
    conditions: ['全新', '九成新', '八成新', '七成新', '六成新及以下'],
    submitting: false
  },

  onLoad(options) {
    const type = options.type || 'task';
    this.setData({ type });
    this.setNavigationTitle(type);
  },

  setNavigationTitle(type) {
    let title = '';
    switch(type) {
      case 'task': title = '发布求助'; break;
      case 'lost': title = '失物招领'; break;
      case 'secondhand': title = '发布二手'; break;
      case 'study': title = '创建小组'; break;
    }
    wx.setNavigationBarTitle({ title: title });
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onDescInput(e) {
    this.setData({ description: e.detail.value });
  },

  onLocationInput(e) {
    this.setData({ location: e.detail.value });
  },

  onTaskCategoryChange(e) {
    this.setData({ taskCategory: this.data.taskCategories[e.detail.value] });
  },

  onRewardInput(e) {
    this.setData({ reward: e.detail.value });
  },

  onSecondhandCategoryChange(e) {
    this.setData({ secondhandCategory: this.data.secondhandCategories[e.detail.value] });
  },

  onPriceInput(e) {
    this.setData({ price: e.detail.value });
  },

  onConditionChange(e) {
    this.setData({ condition: this.data.conditions[e.detail.value] });
  },

  onLostTypeChange(e) {
    this.setData({ lostType: this.data.lostTypes[e.detail.value] });
  },

  onContactInput(e) {
    this.setData({ contact: e.detail.value });
  },

  onStudyCategoryChange(e) {
    this.setData({ studyCategory: this.data.studyCategories[e.detail.value] });
  },

  onMaxMembersInput(e) {
    this.setData({ maxMembers: e.detail.value });
  },

  async onSubmit() {
    const { type, title, description, location } = this.data;
    
    if (!title || !description) {
      wx.showToast({ title: '请填写标题和描述', icon: 'none' });
      return;
    }

    if (!app.globalData.isLogin || !app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: '发布中...' });

    let url = '';
    let data = {};

    if (type === 'task') {
      url = app.globalData.apiBase + '?action=tasks';
      data = {
        title: title,
        description: description,
        category: this.data.taskCategory,
        location: location,
        reward: this.data.reward || '面议',
        publisherId: app.globalData.userInfo.id,
        publisherName: app.globalData.userInfo.name
      };
    } else if (type === 'lost') {
      url = app.globalData.apiBase + '?action=lost';
      data = {
        title: title,
        description: description,
        type: this.data.lostType,
        location: location,
        contact: this.data.contact,
        publisherId: app.globalData.userInfo.id,
        publisherName: app.globalData.userInfo.name
      };
    } else if (type === 'secondhand') {
      if (!this.data.price || this.data.price <= 0) {
        wx.hideLoading();
        wx.showToast({ title: '请填写有效价格', icon: 'none' });
        this.setData({ submitting: false });
        return;
      }
      url = app.globalData.apiBase + '?action=secondhand';
      data = {
        title: title,
        description: description,
        price: parseFloat(this.data.price),
        category: this.data.secondhandCategory,
        condition: this.data.condition,
        location: location,
        sellerId: app.globalData.userInfo.id,
        sellerName: app.globalData.userInfo.name
      };
    } else if (type === 'study') {
      url = app.globalData.apiBase + '?action=study';
      data = {
        name: title,
        description: description,
        category: this.data.studyCategory,
        location: location,
        maxMembers: parseInt(this.data.maxMembers),
        creatorId: app.globalData.userInfo.id,
        creatorName: app.globalData.userInfo.name
      };
    }

    try {
      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: url,
          method: 'POST',
          header: { 'Content-Type': 'application/json' },
          data: data,
          success: (res) => {
            if (res.data.success) resolve(res.data);
            else reject(res.data);
          },
          fail: reject
        });
      });
      wx.hideLoading();
      wx.showToast({ title: '发布成功' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 1500);
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: '发布失败', icon: 'none' });
      console.error('发布失败:', err);
      this.setData({ submitting: false });
    }
  }
});