Page({
  data: {
    categoryId: '',
    categoryName: '',
    articles: [],
    loading: false
  },
  onLoad(options) {
    this.setData({
      categoryId: options.categoryId,
      categoryName: options.categoryName
    });
    this.loadArticles();
  },
  loadArticles() {
    this.setData({ loading: true });
    // 调用云函数 getArticles，获取已通过（approved）且属于当前分类的文章
    wx.cloud.callFunction({
      name: 'getArticles',
      data: {
        status: 'approved',
        categoryId: this.data.categoryId,
        orderBy: 'createdAt',
        order: 'desc'
      }
    }).then(res => {
      this.setData({ loading: false });
      if (res.result.success) {
        this.setData({ articles: res.result.data });
      } else {
        wx.showToast({ title: '加载失败', icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      this.setData({ loading: false });
      wx.showToast({ title: '网络错误', icon: 'none' });
    });
  },
  goToDetail(e) {
    const { id, link } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}&link=${link}`
    });
  }
});