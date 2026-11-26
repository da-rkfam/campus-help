// pages/secondhand/secondhand.js
const { request } = require('../../utils/request.js');

Page({
  data: {
    items: [],
    keyword: '',
    currentCategory: '',
    isLoading: false
  },

  onLoad() {
    this.loadItems();
  },

  onPullDownRefresh() {
    this.loadItems().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadItems() {
    this.setData({ isLoading: true });
    try {
      const res = await request('?action=secondhand');
      let items = res.secondhandItems;
      
      if (this.data.keyword) {
        const kw = this.data.keyword.toLowerCase();
        items = items.filter(i => 
          i.title.toLowerCase().includes(kw) || 
          (i.description && i.description.toLowerCase().includes(kw))
        );
      }
      
      if (this.data.currentCategory) {
        items = items.filter(i => i.category === this.data.currentCategory);
      }
      
      this.setData({ items, isLoading: false });
    } catch (err) {
      this.setData({ isLoading: false });
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.loadItems();
  },

  clearSearch() {
    this.setData({ keyword: '' });
    this.loadItems();
  },

  filterByCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ currentCategory: category });
    this.loadItems();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/secondhand-detail/secondhand-detail?id=${id}` });
  }
});