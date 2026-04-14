Page({
  data: {
    hasLogin: false,
    userInfo: null
  },
  onLoad() {
    // 检查本地是否有登录态
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ hasLogin: true, userInfo });
    }
  },
  handleLogin() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo;
        wx.setStorageSync('userInfo', userInfo);
        // 调用云函数 login
        wx.cloud.callFunction({
          name: 'login',
          data: { userInfo: userInfo }
        }).then(result => {
          console.log('登录云函数结果', result);
          if (result.result.success) {
            // 保存用户角色（用于判断是否显示管理员入口）
            wx.setStorageSync('userRole', result.result.role);
            this.setData({ hasLogin: true, userInfo });
            wx.showToast({ title: '登录成功', icon: 'success' });
            wx.navigateTo({ url: '/pages/index/index' });
          } else {
            wx.showToast({ title: result.result.message || '登录失败', icon: 'none' });
          }
        }).catch(err => {
          console.error('云函数调用失败', err);
          wx.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
        });
      },
      fail: (err) => {
        console.error('获取用户信息失败', err);
        wx.showToast({ title: '授权失败', icon: 'none' });
      }
    });
  },
  goToIndex() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});