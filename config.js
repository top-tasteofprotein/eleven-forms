// Shared by every Eleven form page. INBOX: Eleven's forms inbox (the Cloudflare Worker in eleven-ops/worker/), where
// a form opened right inside the group sends its answers. (Before it existed,
// forms opened only from the bot's private chat.)
window.ELEVEN = { INBOX: "https://eleven-forms.eleven-forms-inbox.workers.dev" };
