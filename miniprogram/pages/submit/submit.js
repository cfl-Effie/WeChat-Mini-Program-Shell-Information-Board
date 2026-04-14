Page({
  data: {
    link: '',
    submitting: false,
    result: ''
  },
  onLinkInput(e) {
    this.setData({ link: e.detail.value });
  },
  submitLink() {
    if (!this.data.link) {
      wx.showToast({ title: '请输入链接', icon: 'none' });
      return;
    }
    this.setData({ submitting: true, result: '' });
    // 调用云函数 submitArticle
    wx.cloud.callFunction({
      name: 'submitArticle',
      data: { link: this.data.link }
    }).then(res => {
      this.setData({ submitting: false });
      if (res.result.success) {
        this.setData({ result: '提交成功，等待管理员审核' });
        wx.showToast({ title: '提交成功', icon: 'success' });
        this.setData({ link: '' });
      } else {
        this.setData({ result: res.result.message });
        wx.showToast({ title: res.result.message, icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      this.setData({ submitting: false, result: '提交失败，请检查网络' });
      wx.showToast({ title: '提交失败', icon: 'none' });
    });
  }
});