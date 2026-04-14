const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const { categoryId, status, limit = 20, skip = 0, orderBy = 'createdAt', order = 'desc', _id } = event;
  
  try {
    let query = db.collection('articles');
    // 如果传了 _id，直接查询单条
    if (_id) {
      const res = await query.doc(_id).get();
      return { success: true, data: [res.data] };
    }
    // 动态构建 where 条件
    let whereCondition = {};
    if (status) whereCondition.status = status;
    if (categoryId) whereCondition.categoryId = categoryId;
    if (Object.keys(whereCondition).length > 0) {
      query = query.where(whereCondition);
    }
    const res = await query.orderBy(orderBy, order).skip(skip).limit(limit).get();
    return { success: true, data: res.data };
  } catch (err) {
    console.error(err);
    return { success: false, error: err.message };
  }
};