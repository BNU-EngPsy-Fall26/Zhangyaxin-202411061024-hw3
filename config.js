// 运行配置（均为可公开信息）
// 注意：这里只放项目码。下载密钥、任何凭据都不能写进前端代码。
window.CONFIG = {
  LAB: 'https://attention-lab-production.up.railway.app',  // 服务端地址
  PROJECT: '3GV2V4',      // 项目码
  VERSION: 'v2',          // 版本标签：这一版为改进后的复测，日志按版本分开
  TEMPERATURE: 0.2,       // 0–1.5：降低随机性，让计算类回答更稳定
  MAX_TOKENS: 1200,       // 单次回答上限（≤ 2000）
  KEEP_TURNS: 6,          // 多轮对话只把最近 6 轮发给模型（记忆窗口）
};
