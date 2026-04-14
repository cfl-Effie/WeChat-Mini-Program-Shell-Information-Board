Page({
  data: {
    currentTab: 'pending',   // 'pending' 或 'approved'
    articles: [],
    loading: false
  },
  onLoad() {
    this.loadArticles();
  },
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
    this.loadArticles();
  },
  loadArticles() {
    this.setData({ loading: true });
    // 调用 getArticles 云函数，根据状态获取列表
    wx.cloud.callFunction({
      name: 'getArticles',
      data: {
        status: this.data.currentTab,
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
  approve(e) {
    const id = e.currentTarget.dataset.id;
    // 弹出分类选择（可选，简单处理先不选分类，直接通过）
    wx.showModal({
      title: '通过审核',
      content: '确定通过该文章吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateArticleStatus(id, 'approved', '');
        }
      }
    });
  },
  reject(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '驳回',
      content: '确定驳回该文章吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateArticleStatus(id, 'rejected', '');
        }
      }
    });
  },
  updateArticleStatus(articleId, status, categoryId) {
    wx.cloud.callFunction({
      name: 'approveArticle',
      data: {
        articleId: articleId,
        status: status,
        categoryId: categoryId
      }
    }).then(res => {
      if (res.result.success) {
        wx.showToast({ title: res.result.message, icon: 'success' });
        this.loadArticles(); // 刷新列表
      } else {
        wx.showToast({ title: res.result.message || '操作失败', icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      wx.showToast({ title: '网络错误', icon: 'none' });
    });
  }
});