# eleven-forms

The form pages of the Eleven bot in Telegram (Telegram "Mini Apps"), served as a free GitHub page.

- Only the forms live here: questions and answer boxes. No names, numbers, passwords or data of anyone's.
- A form is opened from a button in someone's private chat with the bot. It hands its answers to Telegram
  (`Telegram.WebApp.sendData`), and Telegram gives them to the bot as a message from that person. Nothing here
  talks to a server or a database.
- `eb-confirm/`: the EB confirm form (questions EB answers for the Petpooja recipe sheet). Its `questions.json` is
  built by `tools/eb_questions.py` in the private `eleven-ops` project; do not edit it by hand.
