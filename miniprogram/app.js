App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库');
      return;
    }
    wx.cloud.init({
      env: 'cloud1-2ghnhds044007b4c',  // 确认这是你的环境ID
      traceUser: true,
    });
    // // 可选：测试云开发是否可用
    // wx.cloud.callFunction({
    //   name: 'login',
    //   data: { test: true },
    //   success: res => console.log('云函数调用成功', res),
    //   fail: err => console.error('云函数调用失败', err)
    // });
  }
});