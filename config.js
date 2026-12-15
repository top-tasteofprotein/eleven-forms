// Shared by every Eleven form page. INBOX: Eleven's forms inbox (the Cloudflare Worker in eleven-ops/worker/), where
// a form opened right inside the group sends its answers. Empty until the founder's Cloudflare account exists; until
// then forms open only from the bot's private chat and hand their answers back through Telegram.
window.ELEVEN = { INBOX: "" };
