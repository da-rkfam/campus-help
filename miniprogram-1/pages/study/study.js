// pages/study/study.js
const app = getApp();

Page({
  data: {
    groups: [],
    keyword: '',
    currentCategory: '',
    isLoading: false
  },

  onLoad() {
    this.loadGroups();
  },

  onShow() {
    this.loadGroups();
  },

  onPullDownRefresh() {
    this.loadGroups().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  loadGroups() {
    this.setData({ isLoading: true });
    
    wx.request({
      url: app.globalData.apiBase + '?action=getStudyGroups',
      method: 'GET',
      success: (res) => {
        if (res.data.success) {
          let groups = res.data.studyGroups || [];
          
          if (this.data.keyword) {
            const kw = this.data.keyword.toLowerCase();
            groups = groups.filter(g => 
              g.name.toLowerCase().includes(kw) || 
              (g.description && g.description.toLowerCase().includes(kw))
            );
          }
          
          if (this.data.currentCategory) {
            groups = groups.filter(g => g.category === this.data.currentCategory);
          }
          
          this.setData({ groups, isLoading: false });
        } else {
          this.setData({ isLoading: false });
        }
      },
      fail: () => {
        this.setData({ isLoading: false });
        wx.showToast({ title: '加载失败', icon: 'none' });
      }
    });
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.loadGroups();
  },

  clearSearch() {
    this.setData({ keyword: '' });
    this.loadGroups();
  },

  filterByCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ currentCategory: category });
    this.loadGroups();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/study-detail/study-detail?id=${id}` });
  }
});