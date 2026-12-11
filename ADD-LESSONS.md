# Adding and fixing lessons

All built-in lessons live in `study-studio.html`. People's saved progress no longer holds a copy of them, so a change you deploy reaches everyone on their next visit. There's no version number to bump.

## Add a new lesson

1. Open `study-studio.html` and search for `const LESSONS = [`.
2. Add an entry at the end of the list, before the closing `];`:

```js
{subject:"Science", path:["Year 7","Cells"], name:"Parts of a cell", cards:[
  ["What controls the cell?", "nucleus"],
  ["Where does respiration happen?", "mitochondria"],
  {q:"Which part is only in plant cells?", opts:["cell wall","nucleus","cell membrane"], a:0},
  {q:"Animal cells have chloroplasts.", tf:false},
  {q:"Put these in order, smallest first.", order:["atom","cell","tissue","organ"]}
]},
```

3. Save the file, open it in a browser and find the set in the Library at **Science › Year 7 › Cells › Parts of a cell**.
4. Upload `study-studio.html` to GitHub. Netlify publishes it in about a minute.

### What each part means

| Part | What to put |
|---|---|
| `subject` | Maths, Science, English, German, Spanish, French, Chinese, Japanese or Grade Sets |
| `path` | The folders it sits in, e.g. `["Year 8","Earth science"]`. Use `[]` to put it straight under the subject. |
| `name` | The set's name. Keep it different from the other sets in the same folder. |
| `cards` | The questions. You can mix any of the kinds below. |

### Kinds of card

| Card | Looks like |
|---|---|
| Typed answer | `["Question", "Answer"]` |
| Multiple choice | `{q:"Question", opts:["right","wrong","wrong"], a:0}` where `a` is the position of the right option, counting from 0 |
| True or false | `{q:"Statement", tf:true}` or `{q:"Statement", tf:false}` |
| Put in order | `{q:"Put these in order…", order:["first","second","third"]}` |

Some typed cards are shown as multiple choice or true/false so sessions have some variety. That happens automatically.

### Tips for answers

- **Two right answers:** write them with a slash, like `"big / large"` or `"er/sie"`. Either one is marked right. (Numbers such as `1/4` are left alone.)
- **Chinese and Japanese:** write `"字 (romanisation)"`, for example `"水 (mizu)"`. Typing either the characters or the romanisation is marked right.
- **German, Spanish and French:** endings count. "dice" for "dices" gets a "try again" instead of a tick.
- **Make the question say exactly what it wants.** If two answers could fit, add a hint, e.g. `"'you are' (tú ___, ser)"`.

## Fix or reword an existing card

Search the file for the card's text and edit it.

The site recognises each card by its question and answer. If you change either one, that card starts fresh for everyone, and its old scores stop showing. Fixing a typo is fine. Just don't reword hundreds of cards for no reason.

## Rename or move a set

Change its `name` or `path`. Past sessions stay in people's history. They just won't be linked to the renamed set any more.

## Free or Premium

You don't choose this. It's picked automatically from the set's subject, folder and name: about 1 in 4 sets is free, 1 in 4 is Premium, and the rest are free except for a question or two. Renaming a set can change which group it lands in.

## Checking your work

Open `study-studio.html` in Chrome, press F12 and look at the Console tab. Red errors usually mean a missing comma, quote or bracket in the lesson you just added.
