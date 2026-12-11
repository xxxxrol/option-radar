// Minimal Telegram Bot API sender. Does nothing when not configured.
export function makeTelegram({ token, chatId }) {
  const enabled = Boolean(token && chatId);
  async function send(text) {
    if (!enabled) return false;
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) console.error(JSON.stringify({ level: 'warn', msg: 'telegram_failed', status: res.status }));
      return res.ok;
    } catch (e) {
      console.error(JSON.stringify({ level: 'warn', msg: 'telegram_error', err: String(e.message || e) }));
      return false;
    }
  }
  return { enabled, send };
}
