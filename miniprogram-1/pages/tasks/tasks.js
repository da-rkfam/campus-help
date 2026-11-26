// pages/tasks/tasks.js
const app = getApp();

Page({
  data: {
    tasks: [],
    keyword: '',
    currentCategory: '',
    isLoading: false
  },

  onLoad() {
    this.loadTasks();
  },

  onShow() {
    this.loadTasks();
  },

  onPullDownRefresh() {
    this.loadTasks().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadTasks() {
    this.setData({ isLoading: true });
    
    try {
      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: app.globalData.apiBase + '?action=tasks',
          method: 'GET',
          success: (res) => {
            if (res.data.success) resolve(res.data);
            else reject(res.data);
          },
          fail: reject
        });
      });
      
      let tasks = res.tasks || [];
      
      // 关键词筛选
      if (this.data.keyword) {
        const kw = this.data.keyword.toLowerCase();
        tasks = tasks.filter(task => 
          task.title.toLowerCase().includes(kw) || 
          (task.description && task.description.toLowerCase().includes(kw))
        );
      }
      
      // 分类筛选
      if (this.data.currentCategory) {
        tasks = tasks.filter(task => task.category === this.data.currentCategory);
      }
      
      this.setData({ tasks, isLoading: false });
      console.log('任务数据加载成功:', tasks.length);
    } catch (err) {
      this.setData({ isLoading: false });
      console.error('加载任务失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.loadTasks();
  },

  clearSearch() {
    this.setData({ keyword: '' });
    this.loadTasks();
  },

  filterByCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ currentCategory: category });
    this.loadTasks();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/task-detail/task-detail?id=${id}` });
  }
});