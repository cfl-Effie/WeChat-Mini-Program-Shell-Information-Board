Page({
  data: {
    article: {
      aiTitle: '',
      aiSummary: '',
      pubTime: '',
      link: ''
    },
    articleId: ''
  },
  onLoad(options) {
    const { id, link } = options;
    this.setData({ articleId: id });
    // 如果传了 link，先用 link 显示，再从数据库拉取完整信息
    if (link) {
      this.setData({ 'article.link': link });
    }
    if (id) {
      this.loadArticleDetail(id);
    }
  },
  loadArticleDetail(articleId) {
    // 调用 getArticles 云函数，通过 _id 查询单条记录
    wx.cloud.callFunction({
      name: 'getArticles',
      data: {
        _id: articleId
      }
    }).then(res => {
      if (res.result.success && res.result.data.length > 0) {
        const article = res.result.data[0];
        this.setData({
          article: {
            aiTitle: article.aiTitle,
            aiSummary: article.aiSummary,
            pubTime: article.pubTime,
            link: article.link
          }
        });
      } else {
        wx.showToast({ title: '获取文章详情失败', icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      wx.showToast({ title: '网络错误', icon: 'none' });
    });
  },
  copyLink() {
    wx.setClipboardData({
      data: this.data.article.link,
      success: () => {
        wx.showToast({ title: '链接已复制，请到浏览器打开', icon: 'none' });
      }
    });
  }
});