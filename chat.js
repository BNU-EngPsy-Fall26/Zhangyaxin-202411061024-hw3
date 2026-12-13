// 对话与测试共用的请求模块
// 请求发到 LAB 提供的接口，服务端负责调用模型并按项目码、版本、对话编号记录日志。

function newSession() {
  return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// messages：[{role:'user'|'assistant', content:'...'}, ...]，最后一条必须是用户的提问
async function askAgent(messages, { session, version } = {}) {
  const C = window.CONFIG;
  const keep = messages.slice(-(C.KEEP_TURNS * 2 + 1));          // 只保留最近几轮（记忆窗口）
  let res;
  try {
    res = await fetch(C.LAB + '/api/hw3/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project: C.PROJECT,
        system: window.buildSystem(),
        messages: keep,
        session: session || '',
        version: version || C.VERSION,
        temperature: C.TEMPERATURE,
        max_tokens: C.MAX_TOKENS,
      }),
    });
  } catch (e) {
    throw new Error('连不上服务器：请检查网络（' + e.message + '）');
  }
  let r;
  try { r = await res.json(); } catch (e) { throw new Error('服务器返回格式错误（HTTP ' + res.status + '）'); }
  if (!r.ok) throw new Error(r.msg || ('请求失败（HTTP ' + res.status + '）'));
  return r;   // { ok, reply, log_id, latency_ms, usage, quota: { calls_left, tokens_left } }
}

// 给一条回答打标签（测试页用）：label 如 correct / partial / wrong / refused / ok_refusal / over_refusal
async function labelLog(logId, label, note = '') {
  const C = window.CONFIG;
  const res = await fetch(C.LAB + '/api/hw3/label', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project: C.PROJECT, log_id: logId, label, note }),
  });
  return res.json();
}

// 把模型回答安全地显示成 HTML：先转义，再处理 **粗体**、`代码`、换行（不执行模型输出里的任何 HTML）
function renderReply(text) {
  const esc = String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let h = esc.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
  // 【出处】渲染成可点击的溯源入口；点击事件由使用页面按需绑定，测试台中无绑定也不影响显示
  h = h.replace(/【出处】/g, '<span class="cite" data-cite="1" title="查看来源详情">【出处】▸</span>');
  return h;
}

window.askAgent = askAgent; window.labelLog = labelLog; window.renderReply = renderReply; window.newSession = newSession;
