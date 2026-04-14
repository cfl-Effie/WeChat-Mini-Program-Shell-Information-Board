Page({
  data: {
    categories: [
      { id: '1', name: '通知公告', icon: '/images/notice.png' },
      { id: '2', name: '学术讲座', icon: '/images/lecture.png' },
      { id: '3', name: '校园活动', icon: '/images/activity.png' }
    ],
    isAdmin: false
  },
  onLoad() {
    const role = wx.getStorageSync('userRole');
    this.setData({ isAdmin: role === 'admin' });
  },
  goToList(e) {
    const { id, name } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/list/list?categoryId=${id}&categoryName=${name}`
    });
  },
  goToSubmit() {
    wx.navigateTo({ url: '/pages/submit/submit' });
  },
  goToAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' });
  }
});