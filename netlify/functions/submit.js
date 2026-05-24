exports.handler = async (event) => {
  try {
    const data = JSON.parse(event.body);

    // 获取 token
    const tokenRes = await fetch(
      "https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          app_id: process.env.FEISHU_APP_ID,
          app_secret: process.env.FEISHU_APP_SECRET
        })
      }
    );

    const tokenData = await tokenRes.json();

    const tenant_access_token = tokenData.tenant_access_token;

    // 写入飞书表格
    const feishuRes = await fetch(
      `https://open.feishu.cn/open-apis/bitable/v1/apps/${process.env.FEISHU_BASE_TABLE_ID}/tables/${process.env.FEISHU_BASE_TABLE_ID}/records`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tenant_access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fields: data
        })
      }
    );

    const result = await feishuRes.json();

    return {
      statusCode: 200,
      body: JSON.stringify(result)
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: err.message
      })
    };
  }
};