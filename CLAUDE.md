# Notes for Claude

## Agree before changing code

The owner writes in Indonesian; reply in Indonesian.

When a request is ambiguous (for example, which "ladang", "farm" or "area" is meant), do not change any code yet.
First restate in your own words what you understood, ask about the unclear parts, and wait until the owner
confirms that you both mean the same thing. Only then start editing.

## Prompts for ChatGPT come as one file

When you prepare a task for ChatGPT, give the owner one ZIP that holds both the prompt (`BACA_DULU.md`) and every attachment, so they download
one file and hand it straight to ChatGPT. Build it with `prompt_chatgpt/buat_paket.py`, and add the one sentence to type along with it.
