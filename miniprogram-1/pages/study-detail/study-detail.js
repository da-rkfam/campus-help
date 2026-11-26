// pages/study-detail/study-detail.js
const app = getApp();

Page({
  data: {
    group: null,
    loading: true,
    currentUser: null,
    isMember: false,
    isCreator: false,
    isFull: false,
    hasApplied: false,
    applications: [],
    showApplications: false
  },

  onLoad(options) {
    console.log('onLoad, options:', options);
    const id = options.id;
    if (id) {
      this.setData({ 'group.id': id });
      this.loadGroupDetail(id);
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' });
      this.setData({ loading: false });
    }
    this.setData({ currentUser: app.globalData.userInfo });
  },

  onShow() {
    this.setData({ currentUser: app.globalData.userInfo });
    if (this.data.group && this.data.group.id) {
      this.loadGroupDetail(this.data.group.id);
    }
  },

  // 加载小组详情
  loadGroupDetail(id) {
    this.setData({ loading: true });
    
    wx.request({
      url: app.globalData.apiBase + '?action=getStudyGroups',
      method: 'GET',
      success: (res) => {
        console.log('小组数据响应:', res.data);
        
        if (res.data.success) {
          const groups = res.data.studyGroups || [];
          const group = groups.find(g => g.id == id);
          
          console.log('找到的小组:', group);
          
          if (group) {
            // 解析成员列表
            let members = [];
            if (group.members) {
              try {
                members = typeof group.members === 'string' ? JSON.parse(group.members) : group.members;
              } catch(e) {
                console.error('解析成员失败:', e);
                members = [];
              }
            }
            
            const currentUser = this.data.currentUser;
            const isMember = currentUser && members.includes(currentUser.name);
            const isCreator = currentUser && group.creator_id === currentUser.id;
            const isFull = (group.current_members || members.length) >= (group.max_members || 10);
            
            this.setData({
              group: {
                ...group,
                members: members
              },
              loading: false,
              isMember,
              isCreator,
              isFull
            });
            
            // 检查是否已申请
            if (currentUser && !isMember && !isCreator) {
              this.checkApplied(id, currentUser.id);
            }
            
            // 如果是组长，加载申请列表
            if (isCreator) {
              this.loadApplications();
            }
          } else {
            this.setData({ loading: false });
            wx.showToast({ title: '小组不存在', icon: 'none' });
          }
        } else {
          this.setData({ loading: false });
          wx.showToast({ title: '加载失败', icon: 'none' });
        }
      },
      fail: (err) => {
        console.error('请求失败:', err);
        this.setData({ loading: false });
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  // 检查是否已申请
  checkApplied(groupId, userId) {
    wx.request({
      url: app.globalData.apiBase + '?action=getApplications&group_id=' + groupId,
      method: 'GET',
      success: (res) => {
        console.log('申请列表响应:', res.data);
        if (res.data.success) {
          const hasApplied = res.data.applications.some(app => app.user_id == userId);
          this.setData({ hasApplied });
        }
      },
      fail: (err) => {
        console.error('检查申请失败:', err);
      }
    });
  },

  // 加载申请列表（仅组长）
  loadApplications() {
    if (!this.data.group || !this.data.group.id) return;
    
    wx.request({
      url: app.globalData.apiBase + '?action=getApplications&group_id=' + this.data.group.id,
      method: 'GET',
      success: (res) => {
        console.log('申请列表:', res.data);
        if (res.data.success) {
          this.setData({ applications: res.data.applications });
        }
      },
      fail: (err) => {
        console.error('加载申请列表失败:', err);
      }
    });
  },

  // 申请加入
  applyJoin() {
    if (!this.data.currentUser) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    if (this.data.hasApplied) {
      wx.showToast({ title: '已申请，请等待审核', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '申请加入',
      content: `确定申请加入「${this.data.group.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '提交中...' });
          
          wx.request({
            url: app.globalData.apiBase + '?action=applyJoinStudy',
            method: 'POST',
            header: { 'Content-Type': 'application/json' },
            data: {
              group_id: this.data.group.id,
              user_id: this.data.currentUser.id,
              user_name: this.data.currentUser.name,
              user_student_id: this.data.currentUser.student_id
            },
            success: (res) => {
              wx.hideLoading();
              console.log('申请响应:', res.data);
              if (res.data.success) {
                wx.showToast({ title: res.data.message });
                this.setData({ hasApplied: true });
              } else {
                wx.showToast({ title: res.data.message, icon: 'none' });
              }
            },
            fail: (err) => {
              wx.hideLoading();
              console.error('申请失败:', err);
              wx.showToast({ title: '申请失败', icon: 'none' });
            }
          });
        }
      }
    });
  },

  // 显示申请列表弹窗
  showApplicationsList() {
    this.loadApplications();
    this.setData({ showApplications: true });
  },

  hideApplicationsList() {
    this.setData({ showApplications: false });
  },

  // 审核申请
  auditApplication(e) {
    const id = e.currentTarget.dataset.id;
    const status = e.currentTarget.dataset.status;
    
    wx.showModal({
      title: '确认',
      content: status === 'approved' ? '确定同意该成员加入吗？' : '确定拒绝该成员加入吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          wx.request({
            url: app.globalData.apiBase + '?action=auditApplication',
            method: 'POST',
            header: { 'Content-Type': 'application/json' },
            data: {
              application_id: id,
              status: status
            },
            success: (res) => {
              wx.hideLoading();
              console.log('审核响应:', res.data);
              if (res.data.success) {
                wx.showToast({ title: res.data.message });
                // 重新加载数据
                this.loadGroupDetail(this.data.group.id);
                this.loadApplications();
              } else {
                wx.showToast({ title: res.data.message, icon: 'none' });
              }
            },
            fail: (err) => {
              wx.hideLoading();
              console.error('审核失败:', err);
              wx.showToast({ title: '操作失败', icon: 'none' });
            }
          });
        }
      }
    });
  },

  // 退出小组
  leaveGroup() {
    wx.showModal({
      title: '确认',
      content: '确定退出这个小组吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '退出中...' });
          
          wx.request({
            url: app.globalData.apiBase + '?action=leaveStudyGroup',
            method: 'POST',
            header: { 'Content-Type': 'application/json' },
            data: {
              group_id: this.data.group.id,
              user_name: this.data.currentUser.name
            },
            success: (res) => {
              wx.hideLoading();
              console.log('退出响应:', res.data);
              if (res.data.success) {
                wx.showToast({ title: res.data.message });
                setTimeout(() => {
                  wx.navigateBack();
                }, 1500);
              } else {
                wx.showToast({ title: res.data.message, icon: 'none' });
              }
            },
            fail: (err) => {
              wx.hideLoading();
              console.error('退出失败:', err);
              wx.showToast({ title: '操作失败', icon: 'none' });
            }
          });
        }
      }
    });
  },

  // 解散小组
  deleteGroup() {
    wx.showModal({
      title: '确认',
      content: '确定解散这个小组吗？此操作不可恢复！',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '解散中...' });
          
          wx.request({
            url: app.globalData.apiBase + '?action=deleteStudyGroup',
            method: 'POST',
            header: { 'Content-Type': 'application/json' },
            data: {
              group_id: this.data.group.id,
              creator_id: this.data.currentUser.id
            },
            success: (res) => {
              wx.hideLoading();
              console.log('解散响应:', res.data);
              if (res.data.success) {
                wx.showToast({ title: res.data.message });
                setTimeout(() => {
                  wx.navigateBack();
                }, 1500);
              } else {
                wx.showToast({ title: res.data.message, icon: 'none' });
              }
            },
            fail: (err) => {
              wx.hideLoading();
              console.error('解散失败:', err);
              wx.showToast({ title: '操作失败', icon: 'none' });
            }
          });
        }
      }
    });
  }
});