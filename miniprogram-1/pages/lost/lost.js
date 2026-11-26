// pages/lost/lost.js
const app = getApp();

Page({
  data: {
    items: [],
    keyword: '',
    currentType: '',
    isLoading: false
  },

  onLoad() {
    this.loadLost();
  },

  onShow() {
    this.loadLost();
  },

  onPullDownRefresh() {
    this.loadLost().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadLost() {
    this.setData({ isLoading: true });
    
    try {
      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: app.globalData.apiBase + '?action=lost',
          method: 'GET',
          success: (res) => {
            if (res.data.success) resolve(res.data);
            else reject(res.data);
          },
          fail: reject
        });
      });
      
      let items = res.lostItems || [];
      
      // 关键词筛选
      if (this.data.keyword) {
        const kw = this.data.keyword.toLowerCase();
        items = items.filter(item => 
          item.title.toLowerCase().includes(kw) || 
          (item.description && item.description.toLowerCase().includes(kw))
        );
      }
      
      // 类型筛选
      if (this.data.currentType) {
        items = items.filter(item => item.type === this.data.currentType);
      }
      
      this.setData({ items, isLoading: false });
      console.log('失物数据加载成功:', items.length);
    } catch (err) {
      this.setData({ isLoading: false });
      console.error('加载失物失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.loadLost();
  },

  clearSearch() {
    this.setData({ keyword: '' });
    this.loadLost();
  },

  filterByType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ currentType: type });
    this.loadLost();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/lost-detail/lost-detail?id=${id}` });
  }
});