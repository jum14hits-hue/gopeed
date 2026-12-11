/**
 * 123云盘 - 直链解析
 */
gopeed.events.onResolve(async (ctx) => {
  const url = ctx.req.url;
  const match = url.match(/\/s\/([a-zA-Z0-9_-]+)/);
  if (!match) throw new Error('无法识别123云盘链接');
  const key = match[1];
  const pwd = (url.match(/pwd=([a-zA-Z0-9]+)/i) || [])[1] || '';
  const h = { 'User-Agent': 'Mozilla/5.0' };

  // 先获取页面提取 shareInfo
  const pageResp = await fetch(`https://www.123pan.com/s/${key}`, { headers: h });
  const html = await pageResp.text();
  const jsonMatch = html.match(/window\.shareInfo\s*=\s*(\{[^}]+\})/);
  if (!jsonMatch) throw new Error('无法解析分享页面');
  const shareInfo = JSON.parse(jsonMatch[1]);

  if (shareInfo.hasPwd && pwd) {
    await fetch(`https://www.123pan.com/api/share/verify?shareKey=${key}&sharePwd=${pwd}`, { headers: h });
  }

  const files = [];
  for (const f of (shareInfo.fileList || shareInfo.fileInfo || [])) {
    const dlink = f.downloadUrl || f.downURL || '';
    if (dlink) files.push({ name: f.fileName || f.name, size: f.fileSize || f.size || 0, req: { url: dlink, headers: h } });
  }
  ctx.res = { name: shareInfo.shareName || '123云盘分享', files };
});
