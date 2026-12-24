# Changelog

`@paulrichez/streaming-markdown` is a fork of
[thetarnav/streaming-markdown](https://github.com/thetarnav/streaming-markdown) (`streaming-markdown` on npm),
by Damian Tarnawski. Versions up to 0.2.15 are the original's.

## 0.4.3

A long paragraph of marks never closed no longer freezes the page: 20 KB of them, inside an element with
`dir="auto"`, held Chromium for 6 to 40 seconds when the paragraph ended. It now takes a few hundredths of a second.

- When marks never closed hold more than 16 nodes, the default renderer gives its parent a `dir` while they move,
  put back as it was: without one, the browser looks for the text's direction again for each node.
- When it holds 256 nodes or more and is itself in an open mark, it goes back to text with the next thing written, not
  right away. If that mark is never closed either, the nodes move once, not once for each mark they are in.
- Marks and code never closed go back to text when the input ends with a line break, spaces after it or not:
  `**a\n  ` stayed bold, and the backtick of a last line stayed code.

## 0.4.2

A reply that pauses shows its last letter: `Hello` was drawn `Hell` until the next character came.

- The parser still holds a character that may open or close something with the next one (a space, `*`, `[`, `!`…).
  Any other is given to the renderer with the chunk it came in.

## 0.4.1

A link in brackets is a link again: `[[1](url)]`, as models write their sources, lost its address.

- Brackets in a link's text are a `Link` of their own while it is not known which one is the link, and get
  `Attr.Unclosed` when they are not: `[a [b] c](url)` is a `Link` that holds `a `, an unclosed `Link` and ` c`. What
  the renderer draws once they are closed is the same. A link never ends up inside another one.
- A mark right after an opening bracket opens and never closes: `2**31 (**bold**)` keeps its bold.

## 0.4.0

A custom renderer must handle `Attr.Unclosed` on inline tokens: it now says that a mark, a bracket or a backtick
was never closed, and the token must go back to text. `default_renderer` does it for you.

- `set_attr(Attr.Unclosed, opener)` is called on `Italic_*`, `Strong_*`, `Strike`, `Code_Inline`, `Link` and `Image`,
  just before their `end_token`, when the block, the cell or the input that holds them ends without their closer.
  Put the opener and the token's children in its place. `2**31 ms`, `*.test.ts`, `_name`, `items[0]`, `[INST]` and a
  backtick alone are text again, where they used to style the rest of the paragraph or lose their brackets.
- A mark after a space opens and never closes; one before a space never opens; `_` does neither inside a word.
  So `**a 2 * 3**`, `_snake_case_` and `2**31, then **bold**` read as they should. `STEP_*, ACTIVITY_*` is text.
- A code span closes on as many backticks as opened it. A newline in it is a space, and a blank line ends it.
- A table's cell ends at its `|`, whatever is open in it. In a cell's code, `\|` is `|`.
- `Attr.Align` (`ALIGN`, 64) is new, on `Table`: `"left,,right"`. A short row gets the cells it lacks.
- A list item holds paragraphs, code, tables, quotes, headings and rules: the indentation of a line says which
  item it is in. A paragraph after a nested list is no longer swallowed by its last item. Blank lines, however
  many, do not end a list.
- `- > quote`, `- ## heading` and `- - item` are blocks in their item. The `>` of a quote is not copied in its code.
- An address ends where a reader sees it end: `https://e.com/docs.`, `(https://e.com)` and `**https://e.com**` link
  the address alone. `www.e.com`, `<https://e.com>` and `<me@e.com>` are links.
- `[a](url "title")`, `[a](<url with spaces>)` and `[a](x_(y))` have the right address. A picture in a link is in the
  link, and a picture never closed ends with its paragraph. Addresses are written percent-encoded, as in
  `u%20v`, and their entities are read: decide on the value `set_attr` gives you.
- A stray mark in a link's text no longer loses the link: `[_app.tsx](url)`, `[*.css](url)`.
- An `Image` can hold emphasis, as a `Link` does: `![**a** b](url)`.
- `## Title ##`, `1)`, `[X]`, `~~~` fences and entities (by number, and the common names) are read. Only `1` starts a
  list in the middle of a paragraph: `The\n2026. edition` is text. Tabs in code stay tabs.
- Windows line ends (`\r\n`) are read as `\n`.
- `smd.min.js` exports `Attr` and `Token`.

## 0.3.2

A custom renderer should handle the new `Attr.Unclosed`: it marks an `Equation_Block` that turned out not to be
maths, and the default renderer already turns it back into text. A renderer that ignores it renders as 0.3.1 did.

- `set_attr(Attr.Unclosed, opener)` is called on an `Equation_Block`, just before its `end_token`, when a display
  block opened by `$$` or `\[` at the end of a line ends without its closer: at a blank line, or at a line that
  opens a block. Pandoc reads none of it as maths (`$$\na\n\nb\n$$` is the paragraphs `$$ a` and `b $$`), but the
  block was drawn as it streamed. The value is the opener, `"$$"` or `"\\["`. `Attr.Unclosed` (`UNCLOSED`, 32) is
  new. The default renderer replaces the `<equation-block>` with a text node: the opener (`[` for `\[`, the
  escaped bracket it was), a newline and the TeX. A block closed by `$$` or `\]`, or still open when the input
  ends, never gets it.
- A `$` inside braces is TeX, not the closer: `$\text{in $x$ units}$` is one formula. `\{` and `\}` are not
  counted.
- `$$` or `\[` ending a table row's line is text, as in a cell: it no longer opens a display block over the
  lines after the row.
- Tables hold together, the same whether written whole, char by char or in any chunks, and no text lands
  outside a cell. A row without its closing pipe ends with its line (GFM): `| a | b\n|---|---|\n| c | d |` is
  one table, where it used to split into two tables and a paragraph. A row with no delimiter row before it is
  a row of the same table (`| a |\n| b |`). A blank or whitespace-only line ends a table, and so does a line
  that does not start with `|`, which is read again as Markdown. In a quote, each line's `>` is the quote's, so
  `> | a |\n> |---|\n> | b |` is one table in one quote.
- A long `---`, `***` or `___` line is read in linear time: a rule of 200 KB took 7.5 s, it takes about 20 ms.
  The line was held whole, and its first character read on every character added to it.

## 0.3.1

Maths now follows Pandoc's rules, and some text renders differently: pass `parser(renderer, {math: false})`
to turn maths off.

- `$` opens a formula only before a non-space, and closes it only after a non-space and not before a digit.
  `$5 and $10`, `$HOME and $PATH` and `$x$5` are text; `$x$`, `$2^{10}$` and `$\frac{1}{2}$.` are maths.
  `\$` is an escape, inside a formula too.
- A formula is written only once its closer is confirmed, so an `Equation_Inline` or `Equation_Block` token, once
  added, is maths, and its `end_token` is where the formula ends. While streaming, the text after a `$` that
  never closes (a price) appears at the end of its line, its table cell or its paragraph — or sooner, at a `$`
  after a space, a backtick, or past 1024 characters (4096 for display maths), when it is given back as text.
- `parser(renderer, {math: false})`: `$` is text, `\(` and `\[` are Markdown escapes, no `Equation_*` token is
  written and nothing is held back. The default is `true`; `parser(renderer)` keeps maths on.
- `$$…$$` and `\[…\]` on one line, or inside a paragraph, are display maths (`Equation_Block`) ending at their
  closer. Before, `$$x$$` was text and its closing `$$` opened a block that swallowed the rest of the reply.
- A display block opened by `$$` or `\[` at the end of a line now also ends at a blank line, as in Pandoc, and at
  a line that opens a block other than a list item (see below); what follows is Markdown again. Either closer
  still closes it, as before. Its lines are TeX, list items included: `$$\na\n- b\n$$` is one formula. In a
  quote, the quote's `>` starting a line is no longer written into the TeX: `> $$\n> x\n> $$` is `x`.
- An inline formula closes only on its own closer: `\(…\)` on `\)`, `$…$` on `$`. A `\(` that never closes is
  text, `(`, where it used to be an `Equation_Inline` holding the rest of the paragraph.
- A formula stops at a line that opens a block: a quote `>` (other than the `>` continuing the quote it is
  in), a rule (three `-`, `*` or `_`, spaces between, alone on its line) or an ATX heading (1 to 6 `#`, then a
  space). Inline maths also stops where smd opens a table row (`|`) or a list item (`-`, `*` or `+`, or digits
  and `.`, then a space). Display maths also stops at a code fence (```` ``` ```` or `~~~`), an HTML block that
  can interrupt a paragraph (`<` then `/`, `!` or `?`, or a block tag such as `<div>`, `<p>` or `<table>`, then
  a space, `>`, `/` or the line's end) and a `#` alone on its line; and at a list item (`-`, `*` or `+`, or
  digits and `.` or `)`, then a space) only when its opener had text after it on its own line
  (`Since $$a = b`), not when `$$` or `\[` ended its line. A formula still held back there is text; a display
  block already written ends there. Other lines are TeX: `$x =\n2y$`, `$a\n2) b$`, `$$a\n2b &= 3$$`,
  `$$\n|a+b| \le |a|+|b|\n$$` and `$$\n<x, y> = 0\n$$` are maths.
- A formula held back does not cross a list item, a table cell or row, a heading's line or a quote: only in a
  paragraph does it go on to the next line.
- The TeX of a formula arrives intact: no escape, emphasis, code span or space trimming is applied inside it.
- No autolink right after a `$` (GFM): `US$http://…`, `$$http://…` and `\$http://…` are text, maths or not.
- `$$` or `\[` at the very end of the input is text, no longer an empty `Equation_Block`. So is one ending its
  line when a blank line, the end or a line opening a block comes next (`$$\n\nx`): the block is added at its
  first line of TeX.
- Tests: maths in every block, streaming step by step, the limits, and `{math: false}`, written whole, char by
  char and at every two-chunk split.

## 0.3.0

First release of the fork. Same API as `streaming-markdown` 0.2.15: replace the import.

- A bracket inside a link's text no longer ends the link: `[[1]](url)` and `[a [b] c](url)` stay links while
  they stream ([upstream #39](https://github.com/thetarnav/streaming-markdown/issues/39)).
- Backticks in the middle of a line no longer close a code fence, as in `function_call(```
  ([upstream PR #46](https://github.com/thetarnav/streaming-markdown/pull/46), by Jason).
- A blockquote or a table inside a list item now stays in it
  ([upstream PR #42](https://github.com/thetarnav/streaming-markdown/pull/42), by Xuepoo), and a table's rows
  there no longer show their indentation as text.
- An underscore inside a word is no longer emphasis: `snake_case_name`, `[read_me.md](url)` — anywhere, a link's
  text included, and the same when a stream splits the word. Reported by
  [upstream PR #29](https://github.com/thetarnav/streaming-markdown/pull/29), which skipped all emphasis in links
  instead and would have broken `[**bold** text](url)`.
- Tests: every two-chunk split of a stream is checked for the cases above.
