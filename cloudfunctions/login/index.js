const cloud = require('../submitArticle/node_modules/wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  const { userInfo } = event; // 前端传入的昵称、头像等

  try {
    // 查询用户是否已存在
    const userRes = await db.collection('users').where({ openId: OPENID }).get();
    if (userRes.data.length === 0) {
      // 新用户：默认角色为 'user'，第一个注册的用户可手动设为管理员（后续可在云控制台修改）
      // 如果你知道自己的openId，可以写死在下面判断中
      let role = 'user';
      // 如果你想把自己设为管理员，可以在这里判断 OPENID === '你的openId'，然后 role = 'admin'
      await db.collection('users').add({
        data: {
          openId: OPENID,
          nickName: userInfo?.nickName || '',
          avatarUrl: userInfo?.avatarUrl || '',
          role: role,
          createTime: Date.now()
        }
      });
      return { success: true, role: role, message: '新用户注册成功' };
    } else {
      // 老用户：返回已有角色
      const user = userRes.data[0];
      return { success: true, role: user.role, message: '登录成功' };
    }
  } catch (err) {
    console.error(err);
    return { success: false, error: err.message };
  }
};