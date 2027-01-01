# TaskBlossom

A to-do list that grows a garden. Every day with finished tasks becomes a flower.

![The page for today, with a flower that grows as tasks get done](docs/today.png)

## What it does

- **Add tasks in one line.** Type `Call the dentist tomorrow !high #health` and the day, priority and category are filled in
- Repeating tasks, steps inside a task, notes, search and filters
- A calendar of the month, and a week to plan: drag a task to its day, or choose it and then the day
- A focus timer with breaks, which keeps running while you use other pages
- Meals with calories, workouts and a chart of your weight
- English and Hebrew, from left to right and from right to left
- Light and dark, on computers and phones
- Undo for everything you delete
- Opens without internet after the first visit

![Planning a week, with a task that is about to get a day](docs/week.png)

![Six weeks of flowers in the garden](docs/garden.png)

One task makes the day sprout and four make it bloom. 25 minutes of focus count like a task. There are also streaks and 15 achievements.

![The app in Hebrew on a phone, in dark colors](docs/phone-hebrew.png)

There is no account and no server. Everything stays in your browser, and you can save a copy to a file and open it in another one.

## Run it

It needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `dist`, ready for any static host.

## Words it understands

These go at the end of a line. `!` and `#` work anywhere in it.

| English | Hebrew | |
| --- | --- | --- |
| `today`, `tomorrow`, `monday` | `היום`, `מחר`, `בשני` | The day |
| `daily`, `weekly`, `monthly` | `כל-יום`, `כל-שבוע`, `כל-חודש` | Repeats |
| `!high`, `!medium`, `!low` | `!גבוהה`, `!בינונית`, `!נמוכה` | Priority |
| `#work` | `#עבודה` | One of your categories |

Press `n` to jump to the line.

## Development

```bash
npm test
npm run lint
npm run build
```

| Folder | What is in it |
| --- | --- |
| `src/lib` | Tasks, dates, the garden, the timer and saving, without any pages |
| `src/pages` | One file for each page |
| `src/components` | The parts that pages share |
| `src/sw.js` | Keeps a copy of the app for when there is no internet |
| `src/i18n` | The texts in both languages |

It is made with React, TypeScript and Vite, and plain CSS.

## License

MIT
