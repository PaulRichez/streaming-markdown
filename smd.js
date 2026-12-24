/*
Streaming Markdown Parser and Renderer
MIT License
Copyright 2024 Damian Tarnawski
https://github.com/thetarnav/streaming-markdown
*/

export const
    DOCUMENT        =  1,
    PARAGRAPH       =  2,
    HEADING_1       =  3,
    HEADING_2       =  4,
    HEADING_3       =  5,
    HEADING_4       =  6,
    HEADING_5       =  7,
    HEADING_6       =  8,
    CODE_BLOCK      =  9,
    CODE_FENCE      = 10,
    CODE_INLINE     = 11,
    ITALIC_AST      = 12,
    ITALIC_UND      = 13,
    STRONG_AST      = 14,
    STRONG_UND      = 15,
    STRIKE          = 16,
    LINK            = 17,
    RAW_URL         = 18,
    IMAGE           = 19,
    BLOCKQUOTE      = 20,
    LINE_BREAK      = 21,
    RULE            = 22,
    LIST_UNORDERED  = 23,
    LIST_ORDERED    = 24,
    LIST_ITEM       = 25,
    CHECKBOX        = 26,
    TABLE           = 27,
    TABLE_ROW       = 28,
    TABLE_CELL      = 29,
    EQUATION_BLOCK  = 30,
    EQUATION_INLINE = 31,
    NEWLINE         = 101,
    MAYBE_URL       = 102,
    MAYBE_TASK      = 103,
    MAYBE_BR        = 104,
    MAYBE_EQ_BLOCK  = 105,
    MAYBE_EQ        = 106,
    LINE_START      = 107, // a block ended with the line before
    BLANK_LINE      = 108, // a blank line came before
    ITEM_START      = 109  // a list item's marker came before, on the same line

/** @enum {(typeof Token)[keyof typeof Token]} */
export const Token = /** @type {const} */({
    Document:       DOCUMENT,
    Blockquote:     BLOCKQUOTE,
    Paragraph:      PARAGRAPH,
    Heading_1:      HEADING_1,
    Heading_2:      HEADING_2,
    Heading_3:      HEADING_3,
    Heading_4:      HEADING_4,
    Heading_5:      HEADING_5,
    Heading_6:      HEADING_6,
    Code_Block:     CODE_BLOCK,
    Code_Fence:     CODE_FENCE,
    Code_Inline:    CODE_INLINE,
    Italic_Ast:     ITALIC_AST,
    Italic_Und:     ITALIC_UND,
    Strong_Ast:     STRONG_AST,
    Strong_Und:     STRONG_UND,
    Strike:         STRIKE,
    Link:           LINK,
    Raw_URL:        RAW_URL,
    Image:          IMAGE,
    Line_Break:     LINE_BREAK,
    Rule:           RULE,
    List_Unordered: LIST_UNORDERED,
    List_Ordered:   LIST_ORDERED,
    List_Item:      LIST_ITEM,
    Checkbox:       CHECKBOX,
    Table:          TABLE,
    Table_Row:      TABLE_ROW,
    Table_Cell:     TABLE_CELL,
    Equation_Block: EQUATION_BLOCK,
    Equation_Inline:EQUATION_INLINE,
})

/**
 * @param   {Token} type
 * @returns {string    } */
export function token_to_string(type) {
    switch (type) {
    case DOCUMENT:       return "Document"
    case BLOCKQUOTE:     return "Blockquote"
    case PARAGRAPH:      return "Paragraph"
    case HEADING_1:      return "Heading_1"
    case HEADING_2:      return "Heading_2"
    case HEADING_3:      return "Heading_3"
    case HEADING_4:      return "Heading_4"
    case HEADING_5:      return "Heading_5"
    case HEADING_6:      return "Heading_6"
    case CODE_BLOCK:     return "Code_Block"
    case CODE_FENCE:     return "Code_Fence"
    case CODE_INLINE:    return "Code_Inline"
    case ITALIC_AST:     return "Italic_Ast"
    case ITALIC_UND:     return "Italic_Und"
    case STRONG_AST:     return "Strong_Ast"
    case STRONG_UND:     return "Strong_Und"
    case STRIKE:         return "Strike"
    case LINK:           return "Link"
    case RAW_URL:        return "Raw URL"
    case IMAGE:          return "Image"
    case LINE_BREAK:     return "Line_Break"
    case RULE:           return "Rule"
    case LIST_UNORDERED: return "List_Unordered"
    case LIST_ORDERED:   return "List_Ordered"
    case LIST_ITEM:      return "List_Item"
    case CHECKBOX:       return "Checkbox"
    case TABLE:          return "Table"
    case TABLE_ROW:      return "Table_Row"
    case TABLE_CELL:     return "Table_Cell"
    case EQUATION_BLOCK: return "Equation_Block"
    case EQUATION_INLINE:return "Equation_Inline"
    }
}

export const
    HREF     = 1,
    SRC      = 2,
    LANG     = 4,
    CHECKED  = 8,
    START    = 16,
    /* Just before a token's end_token: its closer never came, so it was text. The value is what
       was written to open it: "*" "_" "**" "__" "~~" "[" "![", or a code span's backticks and
       the space dropped after them. The default renderer puts the opener and the token's
       children in its place. On an Equation_Block ("$$" or "\\["), the block ended at a blank
       line or at a line that opens a block, so it was not maths (Pandoc). */
    UNCLOSED = 32,
    /* On a Table, once its line of dashes is read, when a column is aligned: "left", "center",
       "right" or nothing by column, with commas between: "left,,right". The default renderer
       puts it on the cells, those of the first row too, which it has written already. */
    ALIGN    = 64

/** @enum {(typeof Attr)[keyof typeof Attr]} */
export const Attr = /** @type {const} */({
    Href    : HREF,
    Src     : SRC,
    Lang    : LANG,
    Checked : CHECKED,
    Start   : START,
    Unclosed: UNCLOSED,
    Align   : ALIGN,
})

/**
 * @param   {Attr} type
 * @returns {string    } */
export function attr_to_html_attr(type) {
    switch (type) {
    case HREF:     return "href"
    case SRC :     return "src"
    case LANG:     return "class"
    case CHECKED:  return "checked"
    case START:    return "start"
    case UNCLOSED: return "data-unclosed"
    case ALIGN:    return "align"
    }
}

/**
 * @param   {number} level
 * @returns {Token } */
export const level_to_heading = (level) => {
    switch (level) {
    case 1:  return HEADING_1
    case 2:  return HEADING_2
    case 3:  return HEADING_3
    case 4:  return HEADING_4
    case 5:  return HEADING_5
    default: return HEADING_6
    }
}
export const heading_from_level = level_to_heading

/**
 * @param   {Token} token
 * @returns {number} */
export const heading_to_level = (token) => {
    switch (token) {
    case HEADING_1: return 1
    case HEADING_2: return 2
    case HEADING_3: return 3
    case HEADING_4: return 4
    case HEADING_5: return 5
    case HEADING_6: return 6
    default:        return 0
    }
}

/**
 * @typedef  {object      } Parser
 * @property {Any_Renderer} renderer        - {@link Renderer} interface
 * @property {string      } text            - Text to be added to the last token in the next flush
 * @property {string      } pending         - Characters for identifying tokens
 * @property {Uint32Array } tokens          - Current token and it's parents (a slice of a tree)
 * @property {number      } len             - Number of tokens in types without root
 * @property {number      } token           - Last token in the tree
 * @property {Uint32Array } spaces          - By token: the column a List_Item's or a code block's content starts at, from its line's start or its quote's `>`
 * @property {string      } indent          - Spaces and tabs read at the start of the line, after the quotes' `>`
 * @property {number      } indent_len      - Columns of {@link Parser.indent}; -1 after a `>`, whose next space is its own
 * @property {number      } fence_end       - Length of the run read at the start of a Code_Fence's line, which may close it; -1 when it cannot
 * @property {number      } fence_start     - Length of the run that opened it
 * @property {string      } fence_char      - Its character: "`" or "~"
 * @property {boolean     } fence_quoted    - A line of the code block had its quote's `>`
 * @property {number      } blockquote_idx  - For Blockquote parsing
 * @property {string      } hr_char         - For horizontal rule parsing
 * @property {number      } hr_chars        - For horizontal rule parsing
 * @property {number      } table_state
 * @property {number      } table_columns   - Cells of the table's first row
 * @property {number      } table_cells     - Cells of the row being read
 * @property {number      } table_filled    - Empty cells added to short rows, in all the tables
 * @property {string      } code_open       - What opened the Code_Inline: its backticks, and the space dropped after them
 * @property {number      } strong_em       - Index of a Strong that *** opened with an Italic in it, 0 if none
 * @property {number      } link_depth      - Brackets opened inside an Image's text, or parentheses in an address, not yet closed
 * @property {number      } link_none       - The Links up to this index hold a link already: they are text
 * @property {string      } url             - Address of the Link or Image being read, without its title and escapes
 * @property {string      } url_in          - Where the reading is in (address "title"): "" the address, ">" an address in < >, " " after it, else the character that ends the title
 * @property {string      } url_tail        - Punctuation a Raw_URL may end before: held until what follows is known
 * @property {boolean     } url_rerun       - Text being given back by an address that was not one: it opens no other
 * @property {string      } last_char       - Last character of the text already flushed but for underscores, "" after a token boundary
 * @property {boolean     } math            - Maths is recognised, see {@link Parser_Options}
 * @property {string      } eq_open         - Opener of the formula held back, or of the display block being written: "$", "\\(", "$$", "\\[" or ""
 * @property {string      } eq_text         - TeX of a formula held back until its closer is confirmed
 * @property {boolean     } eq_space        - The held TeX ends on a space, a tab or a newline
 * @property {boolean     } eq_blank        - Only spaces since a newline: in held TeX, or in an Equation_Block's line
 * @property {string      } eq_line         - Start of a formula's line that may still open a block, see {@link line_opens}
 * @property {number      } eq_head         - The held formula's first line, after the opener: 0 only spaces yet, 1 text, 2 none
 * @property {number      } eq_depth        - Braces open in the held TeX: a $ inside them is TeX, \text{in $x$ units}
 * @property {number      } eq_rerun       - Text being given back by a held formula: 0 none, 1 once, 2 twice or more
 * @property {number      } eq_rerun_at     - {@link Parser.eq_rerun} when the held formula was opened
 */

/* The longest formula held back before it is given up as text. An inline formula is
   rarely over 200 characters and a display formula on one line rarely over a few hundred:
   past these, what is held is text, and holding it longer would stall the stream. */
const EQ_INLINE_MAX  = 1024
const EQ_DISPLAY_MAX = 4096

/* Tags of an HTML block that can interrupt a paragraph (part of CommonMark's type 6 list):
   such a line ends a display formula, see line_opens. <x, y> is TeX. */
const HTML_BLOCK_TAGS = (
    "address article aside blockquote details dialog div dl fieldset figure footer form h1 h2 h3 h4 " +
    "h5 h6 header hr li main nav ol p pre script section style table textarea ul"
).split(" ")

/**
 * @typedef  {object  } Parser_Options
 * @property {boolean=} math - Recognise maths: `$x$`, `$$x$$`, `\(x\)`, `\[x\]`. Default `true`.
 *                             When `false`, `$` is text, `\(` and `\[` are Markdown escapes,
 *                             no Equation token is written and nothing is held back.
 */

const TOKEN_ARRAY_CAP = 256

/* Past these depths the marker of a list or a quote is text, and so is a mark that would open:
   each one left open nests in the last one, and a renderer unwraps them one by one. */
const DEPTH_MAX        = 100
const INLINE_DEPTH_MAX = 20

/* Empty cells the short rows of all the tables are given together: wide first rows over many empty
   ones would make millions. */
const TABLE_FILL_MAX = 4096

/**
 * Makes a new Parser object.
 * @param   {Any_Renderer   } renderer
 * @param   {Parser_Options=} options
 * @returns {Parser         } */
export function parser(renderer, options) {
    const tokens = new Uint32Array(TOKEN_ARRAY_CAP)
    tokens[0] = DOCUMENT
    return {
        renderer   : renderer,
        text       : "",
        pending    : "",
        tokens     : tokens,
        len        : 0,
        token      : DOCUMENT,
        fence_end: 0,
        blockquote_idx: 0,
        hr_char    : '',
        hr_chars   : 0,
        fence_start: 0,
        fence_char : "",
        fence_quoted: false,
        spaces     : new Uint32Array(TOKEN_ARRAY_CAP),
        indent     : "",
        indent_len : 0,
        table_state: 0,
        table_columns: 0,
        table_cells: 0,
        table_filled: 0,
        code_open  : "",
        strong_em  : 0,
        link_depth : 0,
        link_none  : 0,
        url        : "",
        url_in     : "",
        url_tail   : "",
        url_rerun  : false,
        last_char  : "",
        math       : options?.math !== false,
        eq_open    : "",
        eq_text    : "",
        eq_space   : false,
        eq_blank   : false,
        eq_line    : "",
        eq_head    : 0,
        eq_depth   : 0,
        eq_rerun   : 0,
        eq_rerun_at: 0,
    }
}

/**
 * Finish rendering the markdown - flushes any remaining text, and ends what is still open in it
 * with {@link UNCLOSED}.
 * @param   {Parser} p
 * @returns {void  } */
export function parser_end(p) {
    /* A formula still held back is closed by the end ($x$) or was text, which can hold
       back another one ($5 and \(x). Nothing of the end is written into it. */
    while (p.token === MAYBE_EQ) {
        if ("$" === p.eq_open && "$" === p.pending) {
            p.pending = ""
            eq_commit(p)
        } else {
            eq_flush(p)
        }
    }
    /* $$ or \[ with nothing after it, or only spaces on the next line, or the start of a line
       that opens a block: text. A line of TeX after it opens the block. */
    if (p.token === MAYBE_EQ_BLOCK) {
        const after = p.pending.slice(2)
        if (p.eq_line !== "" && 0 === line_opens(p, '\n', true, false)) {
            add_text(p)
            add_token(p, EQUATION_BLOCK)
            p.eq_open  = p.pending.slice(0, 2)
            p.eq_blank = true
            p.pending  = ""
            p.blockquote_idx = 0 // the line is read again
            parser_write(p, after.slice(1))
        } else {
            p.token = p.tokens[p.len]
            p.text += '\\' === p.pending[0] ? '[' : p.pending.slice(0, 2)
            p.pending = ""
            parser_write(p, after)
        }
    }
    /* A display block still being written, at a line's start: the end is no blank line, so
       it ends as in 0.3.1, without UNCLOSED */
    if (p.token === EQUATION_BLOCK && "" === p.eq_line && p.eq_blank) {
        p.text += p.pending
        p.pending = ""
        eq_block_end(p, false)
    }
    /* a last backslash escapes nothing: text */
    if ("\\" === p.pending && p.token !== CODE_INLINE && !is_inside(p, IMAGE)) {
        parser_write(p, "\\")
    }
    if (p.pending.length > 0 && p.token !== NEWLINE) {
        parser_write(p, "\n")
        /* text given back at the end may hold back a formula: [a](u $x */
        if (MAYBE_EQ === p.token || MAYBE_EQ_BLOCK === p.token) return parser_end(p)
    }
    if (LINE_BREAK === p.token) p.token = p.tokens[p.len]
    table_row_end(p)
    while (is_inline(p.token)) end_open_token(p)
}

/**
 * @param   {Parser} p
 * @returns {void  } */
function add_text(p) {
    if (p.text.length === 0) return
    p.renderer.add_text(p.renderer.data, p.text)
    p.last_char = text_end(p)
    p.text = ""
}

/**
 * The character the text ends on, flushed or not: a word goes on across a chunk boundary.
 * Underscores do not count: the star of `STEP_*` comes after a word.
 * @param   {Parser} p
 * @returns {string} */
function text_end(p) {
    let i = p.text.length-1
    while (i >= 0 && '_' === p.text[i]) i -= 1
    return i >= 0 ? p.text[i] : p.last_char
}

/**
 * @param   {number } token
 * @returns {boolean} the token is ended by a closer in the text, which may never come */
function is_inline(token) {
    return token >= CODE_INLINE && token <= LINK || IMAGE === token
}

/**
 * @param   {Parser} p
 * @returns {void  } */
function ensure_paragraph(p) {
    switch (p.token) {
    case LINE_BREAK:
    case DOCUMENT:
    case BLOCKQUOTE:
    case LIST_ORDERED:
    case LIST_UNORDERED:
        add_token(p, PARAGRAPH)
    }
}

/**
 * @param   {Parser} p
 * @param   {string} text
 * @returns {void  } */
function push_text(p, text) {
    ensure_paragraph(p)
    p.text += text
}

/**
 * @param   {Parser} p
 * @returns {void  } */
function end_token(p) {
    p.last_char = ""
    p.len -= 1
    p.link_none = Math.min(p.link_none, p.len)
    p.token = /** @type {Token} */ (p.tokens[p.len])
    p.renderer.end_token(p.renderer.data)
}

/**
 * @param   {Parser} p
 * @returns {number} the index of the last token but for the inline ones */
function block_idx(p) {
    let idx = p.len
    while (is_inline(p.tokens[idx])) idx -= 1
    return idx
}

/**
 * End the last token because what holds it ends. One still waiting for its closer was text.
 * @param   {Parser} p
 * @returns {void  } */
function end_open_token(p) {
    let open = ""
    switch (p.tokens[p.len]) {
    case ITALIC_AST:  open = "*"        ;break
    case ITALIC_UND:  open = "_"        ;break
    case STRONG_AST:  open = "**"       ;break
    case STRONG_UND:  open = "__"       ;break
    case STRIKE:      open = "~~"       ;break
    case LINK:        open = "["        ;break
    case IMAGE:       open = "!["       ;break
    case CODE_INLINE: open = p.code_open;break
    }
    if ("" !== open) p.renderer.set_attr(p.renderer.data, UNCLOSED, open)
    end_token(p)
}

/**
 * @param   {Parser} p
 * @param   {Token } token
 * @returns {void  } */
function add_token(p, token) {
    /*
     If a list doesn't start with a list item
     it means that there was a newline after the list:

     1. foo
     2. bar
     <empty line>
     <not_a_list_item> <- new token
    */
    if ((p.tokens[p.len] === LIST_ORDERED || p.tokens[p.len] === LIST_UNORDERED) &&
        token !== LIST_ITEM
    ) {
        end_token(p)
    }

    p.last_char = ""
    p.len += 1
    p.tokens[p.len] = token
    p.token = token
    p.renderer.add_token(p.renderer.data, token)
}

/**
 * @param   {Parser} p
 * @param   {Token } token - A line break or a rule: it holds nothing
 * @returns {void  } */
function add_leaf(p, token) {
    p.renderer.add_token(p.renderer.data, token)
    p.renderer.end_token(p.renderer.data)
}

/**
 * Hold a formula back: the renderer cannot take a token back,
 * so nothing is written until the closer is confirmed.
 * @param   {Parser} p
 * @param   {string} open
 * @returns {void  } */
function eq_hold(p, open) {
    p.token       = MAYBE_EQ
    p.eq_open     = open
    p.eq_text     = ""
    p.eq_space    = false
    p.eq_blank    = false
    p.eq_line     = ""
    p.eq_head     = 0
    p.eq_depth    = 0
    p.eq_rerun_at = p.eq_rerun
    p.pending     = ""
}

/**
 * Add a character to the held TeX, and keep track of where it stands.
 * @param   {Parser} p
 * @param   {string} char
 * @returns {void  } */
function eq_add(p, char) {
    p.eq_text += char
    p.eq_space = ' ' === char || '\t' === char || '\n' === char
    p.eq_blank = '\n' === char || p.eq_blank && p.eq_space
    if (0 === p.eq_head) p.eq_head = '\n' === char ? 2 : p.eq_space ? 0 : 1
}

/**
 * A held formula met its closer: it is maths, written whole.
 * @param   {Parser} p
 * @returns {void  } */
function eq_commit(p) {
    add_text(p)
    add_token(p, "$" === p.eq_open || "\\(" === p.eq_open ? EQUATION_INLINE : EQUATION_BLOCK)
    p.text = p.eq_text
    add_text(p)
    end_token(p)
    p.eq_open = ""
    p.eq_text = ""
    p.eq_line = ""
}

/**
 * End the display block being written (opened by $$ or \[ ending its line, see MAYBE_EQ_BLOCK).
 * Ended without its own closer — at a blank line, or at a line that opens a block — it was not
 * maths, but the renderer has it already: set_attr(UNCLOSED, opener) says so, before end_token.
 * @param   {Parser } p
 * @param   {boolean} unclosed
 * @returns {void   } */
function eq_block_end(p, unclosed) {
    add_text(p)
    if (unclosed) p.renderer.set_attr(p.renderer.data, UNCLOSED, p.eq_open)
    p.eq_open = ""
    end_token(p)
}

/**
 * A held formula has no closer: it was text, given back to the parser as written.
 * @param   {Parser} p
 * @returns {void  } */
function eq_flush(p) {
    const held  = p.eq_text + p.pending
    const rerun = p.eq_rerun
    /* \( and \[ were escapes: ( and [ */
    p.text   += '\\' === p.eq_open[0] ? p.eq_open[1] : p.eq_open
    p.token   = p.tokens[p.len]
    p.eq_open = ""
    p.eq_text = ""
    p.eq_line = ""
    p.pending = ""
    /* Text given back can hold back a formula again (Pandoc retries at the next opener).
       Given back a second time, only a $ formula can, and its TeX has no $ to open another:
       every character is parsed a bounded number of times. */
    p.eq_rerun = 0 === p.eq_rerun_at ? 1 : 2
    parser_write(p, held)
    p.eq_rerun = rerun
}

/**
 * Read one more character of a formula's line, after its indentation, as the start of a block.
 * A line that opens a block ends the paragraph first (Pandoc parses blocks first), and the
 * formula with it. `p.eq_line` keeps what was read of the line while that is not known yet,
 * and stays short: a rule's first three characters, a list number's nine digits, a tag's name.
 *
 * Every formula stops at a quote `>`, a rule (three `-`, `*` or `_`, spaces between, alone on
 * the line) and an ATX heading (1-6 `#`, then a space). Inline maths also stops at the blocks
 * smd opens there: a table row `|`, a list item (`-`, `*`, `+` or digits with `.`, then a
 * space). Display maths also stops at a code fence (``` or ~~~), an HTML block that can
 * interrupt a paragraph (`<` then `/`, `!` or `?`, or a block tag of {@link HTML_BLOCK_TAGS}
 * then a space, `>`, `/` or the end of the line) and a heading's `#` alone on its line; and at
 * a list item (`-`, `*`, `+` or digits with `.` or `)`, then a space) only with `lists`: when
 * the opener had text after it on its own line. Its other lines are TeX: `2b &= 3`, `-x`, `#1`,
 * `<x, y> = 0`, `|a+b|`.
 * @param   {Parser } p
 * @param   {string } char    - The next character, '\n' at the end of the line
 * @param   {boolean} display - Display maths
 * @param   {boolean} lists   - A list item's line opens a block
 * @returns {number } 1 the line opens a block, 0 it cannot, -1 not known yet */
function line_opens(p, char, display, lists) {
    const line  = p.eq_line
    const first = line[0]
    p.eq_line = ""
    switch (first) {
    case undefined:
        if ('>' === char || '|' === char && !display) return 1
        if ("#-*_".includes(char) ||
            lists   && ('+' === char || is_digit(char)) ||
            display && "`~<".includes(char)
        ) break
        return 0
    /* # Heading */
    case '#':
        if (' ' === char || display && '\n' === char) return 1
        if ('#' === char && line.length < 6) break
        return 0
    /* - item, + item, * item, or a rule: --- * * * ___ */
    case '-': case '*': case '_': case '+':
        if (' ' === char && 1 === line.length && '_' !== first && lists) return 1
        if ('+' === first) return 0
        if (' ' === char || '\t' === char || first === char && line.length >= 3) {
            p.eq_line = line
            return -1
        }
        if (first === char) break
        return '\n' === char && line.length >= 3 ? 1 : 0
    /* ``` or ~~~ */
    case '`': case '~':
        if (first !== char) return 0
        if (2 === line.length) return 1
        break
    /* </x <!-- <? or a block tag: <div> <p class="x"> — not <x, y> */
    case '<': {
        if (1 === line.length && ('/' === char || '!' === char || '?' === char)) return 1
        const name = line.slice(1).toLowerCase()
        if (HTML_BLOCK_TAGS.includes(name) &&
            (' ' === char || '\t' === char || '>' === char || '/' === char || '\n' === char)
        ) return 1
        const next = name + char.toLowerCase()
        if (HTML_BLOCK_TAGS.some(tag => tag.startsWith(next))) break
        return 0
    }
    /* 1. item, and 1) item for display maths: inline, $f(x,\n2) = 3$ is TeX */
    default: {
        const last = line[line.length-1]
        if ('.' === last || ')' === last) return ' ' === char ? 1 : 0
        if ('.' === char || ')' === char && display || is_digit(char) && line.length < 9) break
        return 0
    }
    }
    p.eq_line = line + char
    return -1
}

/**
 * In a quote, a `>` starting a display formula's line is the quote's, as on a paragraph's
 * line, not a block: `> $$\n> x\n> $$` is one formula. It moves `p.blockquote_idx` on.
 * @param   {Parser } p
 * @param   {string } char
 * @returns {boolean} the `>` was the quote's */
function eq_quote(p, char) {
    if ('>' !== char || "" !== p.eq_line) return false
    const idx = idx_of_token(p, BLOCKQUOTE, p.blockquote_idx+1)
    if (-1 === idx) return false
    p.blockquote_idx = idx
    return true
}

/**
 * @param   {Parser} p
 * @param   {number} token
 * @param   {number} start_idx
 * @returns {number} */
function idx_of_token(p, token, start_idx) {
    while (start_idx <= p.len) {
        if (p.tokens[start_idx] === token) {
            return start_idx
        }
        start_idx += 1
    }
    return -1
}

/**
 * End tokens until the parser has the given length.
 * @param   {Parser} p
 * @param   {number} len
 * @returns {void  } */
function end_tokens_to_len(p, len) {

    while (p.len > len) {
        end_open_token(p)
    }
}

/**
 * The innermost quote or list item the line being read is in: those whose `>` was read, then the
 * items it is indented enough for.
 * @param   {Parser} p
 * @param   {number} indent - {@link Parser.indent_len}, or Infinity for a blank line, which leaves no item
 * @returns {number} its index, 0 for the document */
function line_container(p, indent) {
    let idx = p.blockquote_idx
    for (let i = idx+1; i <= p.len; i += 1) {
        switch (p.tokens[i]) {
        case LIST_ORDERED:
        case LIST_UNORDERED:
            continue
        case LIST_ITEM:
            if (p.spaces[i] > indent) return idx
            idx = i
            continue
        }
        break
    }
    return idx
}

/**
 * Columns the line is indented by in its list item, or in its quote or the document.
 * @param   {Parser} p
 * @returns {number} */
function indent_in_container(p) {
    const idx = line_container(p, p.indent_len)
    return p.indent_len - (LIST_ITEM === p.tokens[idx] ? p.spaces[idx] : 0)
}

/**
 * A block starts on this line: end what the line is not in.
 * @param   {Parser} p
 * @returns {void  } */
function end_tokens_to_line(p) {
    end_tokens_to_len(p, line_container(p, p.indent_len))
}

/**
 * A `>` at the start of a line: of a quote the line goes on, or -1.
 * @param   {Parser} p
 * @returns {number} the index of the quote */
function next_quote(p) {
    const idx = line_container(p, p.indent_len) + 1
    return idx <= p.len && BLOCKQUOTE === p.tokens[idx] ? idx : -1
}

/**
 * Read a space or a tab at the start of a line. A tab goes to the next multiple of 4.
 * @param   {Parser } p
 * @param   {string } char
 * @returns {boolean} it was one */
function read_indent(p, char) {
    if (' ' !== char && '\t' !== char) return false
    if (-1 === p.indent_len && ' ' === char) {
        p.indent_len = 0
        return true
    }
    if (-1 === p.indent_len) p.indent_len = 0
    p.indent     += char
    p.indent_len += ' ' === char ? 1 : 4 - p.indent_len % 4
    return true
}

/**
 * What is left of an indentation once so many columns of it are taken.
 * @param   {string} indent
 * @param   {number} columns
 * @returns {string} */
function strip_indent(indent, columns) {
    let column = 0
    let i      = 0
    for (; i < indent.length && column < columns; i += 1) {
        column += '\t' === indent[i] ? 4 - column % 4 : 1
    }
    return " ".repeat(Math.max(0, column - columns)) + indent.slice(i)
}

/**
 * | a | b — a table row without its closing pipe ends with its line, as in GFM: its cell, and
 * anything still open in it, end there, and the next line is the table's again.
 * @param   {Parser } p
 * @returns {boolean} a row was ended */
function table_row_end(p) {
    const row = idx_of_token(p, TABLE_ROW, 1)
    if (-1 === row) return false
    add_text(p)
    end_tokens_to_len(p, row)
    /* | a | — a short row has the cells it lacks, empty */
    if (0 === p.table_state) p.table_columns = p.table_cells
    for (; p.table_cells < p.table_columns && p.table_filled < TABLE_FILL_MAX; p.table_cells += 1) {
        add_token(p, TABLE_CELL)
        end_token(p)
        p.table_filled += 1
    }
    end_token(p)
    p.table_cells = 0
    p.table_state = Math.min(p.table_state + 1, 2)
    p.blockquote_idx = 0
    return true
}

/**
 * |:--|---|--:| — the alignment of each column, see {@link ALIGN}
 * @param   {string} line
 * @returns {string} "" when none is aligned */
function table_align(line) {
    const align = line.trim().replace(/^\||\|$/g, "").split("|").map(cell => {
        cell = cell.trim()
        const right = cell.endsWith(":")
        return !cell.startsWith(":") ? right ? "right" : "" : right ? "center" : "left"
    })
    return align.some(Boolean) ? align.join(",") : ""
}

/**
 * Add an item to the list the line goes on, or to a new one in what holds the line:
 *
 * 1. foo
 *    - bar      <- a new list in "foo"
 *      - baz    <- a new list in "bar"
 *    - qux      <- the list of "bar"
 * @param   {Parser} p
 * @param   {typeof LIST_ORDERED | typeof LIST_UNORDERED} list
 * @param   {number} prefix_length
 * @returns {boolean} false when the marker is text: the lists are too deep, or a number other than
 *                    1 comes in the middle of a paragraph */
function add_list_item(p, list, prefix_length) {
    const inside = line_container(p, p.indent_len)
    if (inside < p.len && list === p.tokens[inside+1]) {
        end_tokens_to_len(p, inside+1)
    } else {
        /* - - - a — each marker on one line has the rest of it read again */
        if (inside >= (ITEM_START === p.token ? 10 : DEPTH_MAX)) return false
        const number = LIST_ORDERED === list ? p.pending.slice(0, -1) : "1"
        if (LINE_BREAK === p.token && "1" !== number && PARAGRAPH === p.tokens[block_idx(p)]) return false
        end_tokens_to_len(p, inside)
        add_token(p, list)
        if ("1" !== number) p.renderer.set_attr(p.renderer.data, START, number)
    }
    const column = p.indent_len + prefix_length
    add_token(p, LIST_ITEM)
    clear_root_pending(p)
    p.spaces[p.len] = column
    p.indent_len    = column
    p.token         = ITEM_START
    return true
}

/**
 * @param   {Parser} p
 * @returns {void  } */
function clear_root_pending(p) {
    p.indent = ""
    p.indent_len = 0
    p.pending = ""
}

/**
 * @param   {string} char
 * @returns {boolean} */
function is_digit(char) {
    return char >= '0' && char <= '9'
}

/**
 * @param   {string} char
 * @returns {boolean} */
function is_alnum(char) {
    return /^[A-Za-z0-9]/.test(char)
}

/**
 * @param   {Parser} p
 * @param   {number} token
 * @returns {boolean} */
function is_inside(p, token) {
    return -1 !== idx_of_token(p, token, 1)
}

/* The named entities a reply may hold; the others stay as written */
const ENTITIES = {
    amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", trade: "™",
    hellip: "…", mdash: "—", ndash: "–", laquo: "«", raquo: "»", euro: "€", deg: "°", times: "×",
    rarr: "→", larr: "←",
}

/**
 * @param   {string} text
 * @returns {string} */
function decode_entities(text) {
    return text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(\w+));/gi, (entity, decimal, hex, name) => {
        if (name) return Object.hasOwn(ENTITIES, name) ? ENTITIES[/** @type {keyof ENTITIES} */(name)] : entity
        const code = decimal ? +decimal : parseInt(hex, 16)
        return 0 === code || code > 0x10ffff || code >= 0xd800 && code < 0xe000 ? "\ufffd" : String.fromCodePoint(code)
    })
}

/**
 * An address as a browser sends it. What is escaped already stays so. Its entities are read here,
 * so that the renderer decides on the address a browser would follow: java&#115;cript:
 * @param   {string} url
 * @returns {string} */
function encode_url(url) {
    url = decode_entities(url)
    try {
        return encodeURI(url).replace(/%25/g, "%")
    } catch {
        return url // half a surrogate pair
    }
}

/**
 * Write an address the text holds as a link: https://e.com, www.e.com, <https://e.com>, <a@e.com>
 * @param   {Parser} p
 * @param   {string} text
 * @param   {string} prefix - What the address lacks: "http://" or "mailto:"
 * @returns {void  } */
function end_raw_url(p, text, prefix) {
    add_text(p)
    p.renderer.set_attr(p.renderer.data, HREF, encode_url(prefix + text))
    end_token(p)
}

/**
 * What follows [text] or ![text] is no address: they were text, and what was read of it is read
 * again. That text opens no address itself, so each character is read twice at most.
 * @param   {Parser} p
 * @param   {string} char
 * @returns {void  } */
function url_flush(p, char) {
    const held  = p.pending.slice(1) // after the ]
    const rerun = p.url_rerun
    p.pending = ""
    p.text   += ']'
    add_text(p)
    end_open_token(p)
    p.url_rerun = true
    parser_write(p, held)
    p.url_rerun = rerun
    parser_write(p, char)
}

/**
 * [text](address) or ![text](address) is whole.
 * @param   {Parser} p
 * @returns {void  } */
function url_end(p) {
    const link = p.token === LINK
    p.renderer.set_attr(p.renderer.data, link ? HREF : SRC, encode_url(p.url))
    end_token(p)
    if (link) p.link_none = p.len
    p.pending    = ""
    p.link_depth = 0
}

const URL_STARTS  = ["http://", "https://", "www."]
const AUTOLINK    = /^[a-z][a-z0-9+.-]+:[^\s<>]*$/i
const EMAIL       = /^[\w.!#$%&'*+/=?^`{|}~-]+@[\w-]+(\.[\w-]+)+$/
/* The longest <address> held back before it is given up as text */
const AUTOLINK_MAX = 1024

const SPACE       = /\s/
const HELD        = /[\s!-'*<>[-`|~]/ // what may open or close something with what follows
const OPENING     = /[\s\p{Ps}\p{Pi}]/u // a space or an opening bracket: (**bold**)
const WORD        = /[\p{L}\p{N}]/u
const PUNCTUATION = /[!-/:-@[-`{-~]/ // ASCII only: **「x」** opens after a letter

/**
 * A run of `*`, `_` or `~` has ended: end or add the emphasis it stands for, or write it as text.
 * The run is in `p.pending`; more than three marks are text.
 *
 * A mark after a space or an opening bracket never closes, and one before a space never opens. Between two others it
 * closes what it can, else it opens; but `_` does neither inside a word, and no mark opens
 * between a word and punctuation (`STEP_*, ACTIVITY_*`). A closer ends what was left open inside.
 * @param   {Parser} p
 * @param   {string} char - The character after the run
 * @returns {void  } */
function read_marks(p, char) {
    const symbol = p.pending[0]
    const strong = '*' === symbol ? STRONG_AST : '_' === symbol ? STRONG_UND : STRIKE
    const italic = '*' === symbol ? ITALIC_AST : '_' === symbol ? ITALIC_UND : 0
    const prev   = text_end(p)
    const word   = WORD.test(prev)
    const opens  = !SPACE.test(char) &&
                   !(word && ('_' === symbol || PUNCTUATION.test(char))) &&
                   p.len - block_idx(p) < INLINE_DEPTH_MAX

    let left = p.pending.length
    p.pending = ""

    if (left < 4 && !OPENING.test(prev) && !('_' === symbol && WORD.test(char))) {
        while (left > 0) {
            let idx = p.len
            /* the innermost emphasis this many marks close: ** closes a strong first */
            while (is_inline(p.tokens[idx]) && !(
                left > 1 && strong === p.tokens[idx] ||
                left % 2 && italic === p.tokens[idx]
            )) idx -= 1
            if (!is_inline(p.tokens[idx])) {
                /* *a *b** */
                if (2 !== left || opens || 0 === italic) break
                idx = p.len
                while (is_inline(p.tokens[idx]) && italic !== p.tokens[idx]) idx -= 1
                if (!is_inline(p.tokens[idx])) break
            }
            add_text(p)
            left -= strong === p.tokens[idx] ? 2 : 1
            /* ***bold>em** em* — the em *** opened goes on after the bold */
            const goes_on = strong === p.tokens[idx] && idx === p.strong_em && italic === p.tokens[idx+1]
            if (goes_on) {
                end_tokens_to_len(p, idx+1)
                end_token(p)
            }
            end_tokens_to_len(p, idx)
            end_token(p)
            if (goes_on) add_token(p, /** @type {Token} */(italic))
            p.strong_em = 0
        }
    }

    if (left > 0) {
        if (opens && left < 4 && (0 !== italic || 2 === left)) {
            add_text(p)
            if (left > 1) add_token(p, strong)
            p.strong_em = 3 === left ? p.len : 0
            if (left % 2) add_token(p, /** @type {Token} */(italic))
        } else {
            p.text += symbol.repeat(left)
        }
    }
}

/**
 * Parse and render another chunk of markdown.
 * @param   {Parser} p
 * @param   {string} chunk
 * @returns {void  } */
export function parser_write(p, chunk) {
    for (const char of chunk) {
        if ('\r' === char) continue // \r\n

        /*
         The start of a line of a code block, up to the code: the > and the indentation of what
         holds the block. The newlines before it are in pending.
        */
        if (p.token === NEWLINE) {
            if (read_indent(p, char)) continue
            if ('>' === char) {
                const quote = next_quote(p)
                if (-1 !== quote) {
                    p.fence_quoted   = true
                    p.blockquote_idx = quote
                    p.indent         = ""
                    p.indent_len     = -1
                    continue
                }
            }
            const fenced = CODE_FENCE === p.tokens[p.len]
            const blank  = '\n' === char
            const inside = line_container(p, blank ? Infinity : p.indent_len)

            if ((fenced || blank || p.indent_len >= p.spaces[p.len]) && (
                inside === p.len-1 ||
                /* > ```\ncode — no line has its >, and the code is the quote's all the same */
                fenced && !p.fence_quoted && BLOCKQUOTE === p.tokens[inside+1]
            )) {
                const indent = strip_indent(p.indent, p.spaces[p.len])
                const line   = p.pending + indent
                p.indent         = ""
                p.indent_len     = 0
                p.blockquote_idx = 0
                if (blank) {
                    /* an indented block does not end on blank lines: held, they go with the next one */
                    if (fenced) {
                        p.text   += line
                        p.pending = char
                    } else {
                        p.pending += char
                    }
                    continue
                }
                p.token     = p.tokens[p.len]
                p.pending   = line
                p.fence_end = fenced && indent.length < 4 ? 0 : -1
            } else {
                /* the block ended with the line before, and this one is read as any other */
                const after_blank = p.pending.length > 1
                add_text(p)
                end_token(p)
                p.token   = after_blank ? BLANK_LINE : LINE_START
                p.pending = ""
            }
        }

        const pending_with_char = p.pending + char

        /*
        Token specific checks
        */
        switch (p.token) {
        case LINE_BREAK:
        case LINE_START:
        case BLANK_LINE:
        case ITEM_START:
        case DOCUMENT:
        case BLOCKQUOTE:
            /* A rule's line is held in pending until its end: reading pending[0] there would
               flatten that growing string on every character, quadratic over the line */
            switch (p.hr_chars > 0 ? p.hr_char : p.pending[0]) {
            case undefined:
                if (read_indent(p, char)) continue

                if (LINE_BREAK !== p.token && '\n' !== char) {
                    /*     code — a paragraph's next line is not code, however indented */
                    const indent = indent_in_container(p)
                    if (indent >= 4) {
                        const column = p.indent_len - indent + 4
                        end_tokens_to_line(p)
                        add_token(p, CODE_BLOCK)
                        p.spaces[p.len] = column
                        p.text = strip_indent(p.indent, column)
                        clear_root_pending(p)
                        parser_write(p, char)
                        continue
                    }
                    /* -   item — its content starts after the spaces */
                    if (ITEM_START === p.token) p.spaces[p.len] = p.indent_len
                }
                p.pending = char
                continue
            case '\n':
                /* A blank line ends all but the list items: the indentation of the next line
                   says which ones it is in. After a marker, it is the marker's line that ends */
                if (ITEM_START === p.token) {
                    p.token = LINE_START
                } else {
                    end_tokens_to_len(p, line_container(p, Infinity))
                    p.token = BLANK_LINE
                }
                clear_root_pending(p)
                p.blockquote_idx = 0
                parser_write(p, char)
                continue
            /* Heading */
            case '#':
                switch (char) {
                case '#':
                    if (p.pending.length < 6) {
                        p.pending = pending_with_char
                        continue
                    }
                    break // fail
                case ' ':
                    end_tokens_to_line(p)
                    add_token(p, heading_from_level(p.pending.length))
                    clear_root_pending(p)
                    continue
                }
                break // fail
            /* Blockquote */
            case '>': {
                const quote = next_quote(p)
                if (-1 !== quote) {
                    p.blockquote_idx = quote
                } else {
                    if (line_container(p, p.indent_len) >= DEPTH_MAX) break // fail
                    end_tokens_to_line(p)
                    add_token(p, BLOCKQUOTE)
                    p.blockquote_idx = p.len
                }

                clear_root_pending(p)
                p.indent_len = -1
                parser_write(p, char)
                continue
            }
            /* Horizontal Rule
               "-- - --- - --"
            */
            case '-':
            case '*':
            case '_':
                if (p.hr_chars === 0) {
                    p.hr_chars = 1
                    p.hr_char = p.pending
                }

                if (p.hr_chars > 0) {
                    switch (char) {
                    case p.hr_char:
                        p.hr_chars += 1
                        p.pending = pending_with_char
                        continue
                    case ' ':
                        p.pending = pending_with_char
                        continue
                    case '\n':
                        if (p.hr_chars < 3) break
                        end_tokens_to_line(p)
                        add_leaf(p, RULE)
                        clear_root_pending(p)
                        p.blockquote_idx = 0
                        p.hr_chars = 0
                        p.token = LINE_START
                        continue
                    }

                    p.hr_chars = 0
                }

                /* Unordered list
                /  * foo
                /  * *bar*
                /  * **baz**
                /*/
                if ('_' !== p.pending[0] &&
                    ' ' === p.pending[1] &&
                    add_list_item(p, LIST_UNORDERED, 2)
                ) {
                    parser_write(p, pending_with_char.slice(2))
                    continue
                }

                break // fail
            /* Code Fence */
            case '`':
            case '~':
                /*  ``?
                      ^
                */
                if (p.pending.length < 3) {
                    if (char === p.pending[0]) {
                        p.pending = pending_with_char
                        p.fence_start = pending_with_char.length
                        continue
                    }
                    p.fence_start = 0
                    break // fail
                }

                /*  ```code`
                           ^
                */
                if ('`' === char && '`' === p.pending[0] && p.pending.length !== p.fence_start) break // fail

                switch (char) {
                case '\n': {
                    /*  ```lang\n
                                ^
                    */
                    const column     = Math.max(0, p.indent_len)
                    const fence_char = p.pending[0]
                    end_tokens_to_line(p)
                    add_token(p, CODE_FENCE)
                    p.spaces[p.len] = column
                    if (p.pending.length > p.fence_start) {
                        p.renderer.set_attr(p.renderer.data, LANG, p.pending.slice(p.fence_start))
                    }
                    clear_root_pending(p)
                    p.blockquote_idx = 0
                    p.fence_quoted = false
                    p.fence_char = fence_char
                    p.token = NEWLINE
                    continue
                }
                default:
                    /*  ````?  ```lang\n
                           ^       ^
                    */
                    if (char === p.pending[0] && p.pending.length === p.fence_start) p.fence_start += 1
                    p.pending = pending_with_char
                    continue
                }
            /*
            List Unordered for '+'
            The other list types are handled with HORIZONTAL_RULE
            */
            case '+':
                if (' ' !== char || !add_list_item(p, LIST_UNORDERED, 2)) break // fail
                continue
            /* List Ordered */
            case '0': case '1': case '2': case '3': case '4':
            case '5': case '6': case '7': case '8': case '9':
                /*
                12. foo
                   ^
                */
                if (/[.)]$/.test(p.pending)) {
                    if (' ' !== char || !add_list_item(p, LIST_ORDERED, p.pending.length+1)) break // fail
                    continue
                } else {
                    if ('.' === char || ')' === char || is_digit(char)) {
                        p.pending = pending_with_char
                        continue
                    }
                }
                break // fail
            /* Table */
            case '|':
                if (ITEM_START === p.token) break // fail

                end_tokens_to_line(p)
                add_token(p, TABLE)
                add_token(p, TABLE_ROW)
                p.table_cells = 0

                clear_root_pending(p)
                parser_write(p, char)

                continue
            }

            let to_write = pending_with_char

            /* In a code span a newline is a space, which may be the one before its closer; in a
               picture's description too */
            if (p.token === LINE_BREAK && (p.tokens[p.len] === CODE_INLINE || is_inside(p, IMAGE))) {
                p.token = p.tokens[p.len]
                to_write = ' ' + to_write
            }
            /* Add a line break and continue in previous token */
            else if (p.token === LINE_BREAK) {
                p.token = p.tokens[p.len]
                add_leaf(p, LINE_BREAK)
                p.last_char = '\n'
            }
            /* The text of a list item, which may start with its [ ] box */
            else if (p.token === ITEM_START) {
                p.token = '[' === p.pending[0] ? MAYBE_TASK : LIST_ITEM
            }
            else {
                const after_blank = BLANK_LINE === p.token
                end_tokens_to_line(p)
                /* right after a block of its item, text is the item's */
                if (after_blank || LIST_ITEM !== p.tokens[p.len]) add_token(p, PARAGRAPH)
                else p.token = LIST_ITEM
            }

            clear_root_pending(p)
            parser_write(p, to_write)
            continue
        case TABLE:
            /* > | b | — in a quote, the line's > is the quote's, as on a paragraph's line */
            if ('>' === char && /^ *$/.test(p.pending)) {
                const quote = idx_of_token(p, BLOCKQUOTE, p.blockquote_idx+1)
                if (-1 !== quote) {
                    p.blockquote_idx = quote
                    continue
                }
            }
            if (p.table_state === 1) {
                switch (char) {
                case '-':
                case ' ':
                case '|':
                case ':':
                    p.pending = pending_with_char
                    continue
                /* |---|---| is the delimiter row; a blank line ends the table (below) */
                case '\n':
                    p.table_state = 2
                    if (/^ *$/.test(p.pending)) {
                        p.pending = char
                    } else {
                        const align = table_align(p.pending)
                        if ("" !== align) p.renderer.set_attr(p.renderer.data, ALIGN, align)
                        p.pending = ""
                        p.blockquote_idx = 0
                    }
                    continue
                default: {
                    /* | b | — no delimiter row: a row of the table all the same (the table
                       is already written). Any other line ends the table and is read again. */
                    const line = p.pending + char
                    p.pending = ""
                    if ('|' === line.trimStart()[0]) {
                        p.table_state = 2
                    } else {
                        end_token(p)
                        p.table_state = 0
                        p.token = LINE_START
                    }
                    parser_write(p, line)
                    continue
                }
                }
            } else {
                /*
                - item
                  | a | b |
                ^^ a row's indentation, inside a list item: not text
                */
                if (' ' === char && /^ *$/.test(p.pending)) {
                    p.pending = pending_with_char
                    continue
                }
                if ('|' === char && /^ +$/.test(p.pending)) {
                    p.pending = char
                    continue
                }
                /* a whitespace-only line is a blank line: it ends the table (below) */
                if ('\n' === char && /^ +$/.test(p.pending)) {
                    p.pending = char
                    continue
                }
                /* x — a line that does not start with | ends the table, and is read again */
                if ('|' !== char && '\n' !== char && /^ *$/.test(p.pending)) {
                    const line = p.pending + char
                    p.pending = ""
                    end_token(p)
                    p.table_state = 0
                    p.token = LINE_START
                    parser_write(p, line)
                    continue
                }
                switch (p.pending) {
                case "|":
                    add_token(p, TABLE_ROW)
                    p.pending = ""
                    parser_write(p, char)
                    continue
                case "\n": {
                    end_token(p)
                    /* a blank line also ends a quote whose > it did not have */
                    const quote = idx_of_token(p, BLOCKQUOTE, p.blockquote_idx+1)
                    if (-1 !== quote) end_tokens_to_len(p, quote - 1)
                    p.pending = ""
                    p.table_state = 0
                    p.token = BLANK_LINE
                    p.blockquote_idx = 0
                    parser_write(p, char)
                    continue
                }
                }
            }
            break
        case TABLE_ROW:
            switch (p.pending) {
            case "":
                break
            case "|":
                add_token(p, TABLE_CELL)
                end_token(p)
                p.table_cells += 1
                p.pending = ""
                parser_write(p, char)
                continue
            case "\n":
                table_row_end(p)
                p.pending = ""
                parser_write(p, char)
                continue
            default:
                add_token(p, TABLE_CELL)
                p.table_cells += 1
                parser_write(p, char)
                continue
            }
            break
        case TABLE_CELL:
            if (p.pending === "|") {
                add_text(p)
                end_token(p)
                p.pending = ""
                parser_write(p, char)
                continue
            }
            break
        case CODE_BLOCK:
        case CODE_FENCE:
            if (p.fence_end >= 0) {
                /*  ```\n<code>\n``??
                                ^
                    the line is held, the newline before it too, while it may be the closer
                */
                if (char === p.fence_char && p.fence_end < p.fence_start) {
                    p.fence_end += 1
                    p.pending    = pending_with_char
                    continue
                }
                if (p.fence_end === p.fence_start) {
                    if (' ' === char || '\t' === char) {
                        p.pending = pending_with_char
                        continue
                    }
                    if ('\n' === char) {
                        add_text(p)
                        end_token(p)
                        p.pending     = ""
                        p.fence_start = 0
                        p.token       = LINE_START
                        continue
                    }
                }
                p.fence_end = -1
            }
            p.text += p.pending
            p.pending = ""
            if ('\n' === char) {
                p.pending = char
                p.token   = NEWLINE
                p.blockquote_idx = 0
            } else {
                p.text += char
            }
            continue
        case CODE_INLINE: {
            /*
             `code` | ``a ` b``
             pending: a space or a cell's backslash, which what follows may drop, then a run
             of backticks, which closes the span when it is as long as the one that opened it
            */
            if ('`' === char) {
                if ('\\' === p.pending) {
                    p.text += p.pending
                    p.pending = ""
                }
                p.pending += char
                continue
            }
            const space = ' ' === p.pending[0] ? 1 : 0
            const ticks = p.code_open.trimEnd().length
            const cell  = '|' === char || '\\' === char ? idx_of_token(p, TABLE_CELL, 1) : -1
            if ('`' === p.pending[space] && p.pending.length === ticks + space) {
                /* the space before the closer goes with the one after the opener, unless the
                   span holds nothing else */
                const dropped = p.code_open.length > ticks
                if (dropped ? 0 === space && "" === text_end(p) : 1 === space) p.text += ' '
                add_text(p)
                end_token(p)
                p.pending = ""
                parser_write(p, char)
                continue
            }
            if ('|' === char && -1 !== cell) {
                /* | `a\|b` | — an escaped pipe is the code's, any other ends the cell */
                if ('\\' === p.pending) {
                    p.text += char
                    p.pending = ""
                    continue
                }
                p.text += p.pending
                p.pending = ""
                add_text(p)
                end_tokens_to_len(p, cell)
                parser_write(p, char)
                continue
            }
            p.text += p.pending
            p.pending = ""
            if ('\n' === char) {
                if (table_row_end(p)) continue
                p.token = LINE_BREAK
                p.blockquote_idx = 0
                add_text(p)
            }
            else if (' ' === char || -1 !== cell) p.pending = char
            else p.text += char
            continue
        }
        /* Checkboxes */
        case MAYBE_TASK:
            /* [ ] | [x] | [X], then a space */
            if (["[", " xX", "]", " "][p.pending.length].includes(char)) {
                p.pending = pending_with_char
                if (p.pending.length < 4) continue

                p.renderer.add_token(p.renderer.data, CHECKBOX)
                if (' ' !== p.pending[1]) {
                    p.renderer.set_attr(p.renderer.data, CHECKED, "")
                }
                p.renderer.end_token(p.renderer.data)
                p.token = p.tokens[p.len]
                p.pending = " "
                continue
            }
            p.token = p.tokens[p.len]
            p.pending = ""
            parser_write(p, pending_with_char)
            continue
        case MAYBE_EQ_BLOCK: {
            /*
             \[?  or  $$?
               ^        ^
            */
            if (2 === p.pending.length) {
                /* \[ or $$ ends its line: held until the next line says (below) */
                if (char === '\n' && idx_of_token(p, TABLE_CELL, 1) === -1) {
                    p.pending = pending_with_char
                    p.eq_line = ""
                    p.blockquote_idx = 0
                }
                /* $$x$$ or \[x\] on one line, or inside a paragraph
                     ^       ^
                */
                else if (char !== '\n' && p.eq_rerun < 2) {
                    eq_hold(p, p.pending)
                    parser_write(p, char)
                }
                /* | a $$ — a table row ends with its line: there, it is text.
                   And text given back twice holds no such formula (see eq_flush) */
                else {
                    p.token = p.tokens[p.len]
                    p.text += '\\' === p.pending[0] ? '[' : p.pending
                    p.pending = ""
                    parser_write(p, char)
                }
                continue
            }
            /*
             $$\n  x
                   ^ the block is added at the first character of TeX on the next line.
             A whitespace-only line, the end, or a line that opens a block comes first:
             the opener was text, and what follows is Markdown.
            */
            if ("" === p.eq_line && (' ' === char || '\t' === char) || eq_quote(p, char)) {
                p.pending = pending_with_char
                continue
            }
            const opens = "" === p.eq_line && '\n' === char ? 1 : line_opens(p, char, true, false)
            if (-1 === opens) {
                p.pending = pending_with_char
                continue
            }
            const open  = p.pending.slice(0, 2)
            const after = p.pending.slice(2) + char
            p.pending = ""
            if (1 === opens) {
                p.token = p.tokens[p.len]
                p.text += '\\' === open[0] ? '[' : open
                parser_write(p, after)
            } else {
                add_text(p)
                add_token(p, EQUATION_BLOCK)
                p.eq_open  = open
                p.eq_blank = true
                p.blockquote_idx = 0 // the line is read again
                parser_write(p, after.slice(1))
            }
            continue
        }
        case EQUATION_BLOCK:
            /* \] or $$: either closes it */
            if ("\\]" === pending_with_char || "$$" === pending_with_char) {
                eq_block_end(p, false)
                p.pending = ""
                continue
            }
            /* > x — in a quote, its own marker (see eq_quote) */
            if (p.eq_blank && eq_quote(p, char)) continue
            /* A line that opens a block — a heading, a fence, a quote, HTML, a rule — ends it,
               and what follows is Markdown again. A list item's line is TeX: the opener ended
               its line. The line is held until it is known (see line_opens). */
            if (p.eq_line !== "" || p.eq_blank && ' ' !== char && '\t' !== char && '\n' !== char) {
                /* the newline and indentation before it are the formula's */
                if ("" === p.eq_line) {
                    p.text += p.pending
                    p.pending = ""
                }
                const opens = line_opens(p, char, true, false)
                if (-1 === opens) {
                    p.pending += char
                    continue
                }
                const line = p.pending + char
                p.pending = ""
                if (1 === opens) {
                    eq_block_end(p, true)
                    p.token = LINE_BREAK // the quote's markers on the line are read already
                    parser_write(p, line)
                } else {
                    /* TeX: written on as usual */
                    p.eq_blank = false
                    p.text += line.slice(0, -1)
                    parser_write(p, char)
                }
                continue
            }
            /* A whitespace-only line ends it, as a blank line ends display maths in Pandoc:
               what follows is Markdown again */
            if ('\n' === char) {
                if (p.eq_blank) {
                    p.text += p.pending
                    eq_block_end(p, true)
                    p.pending = char
                    p.token = LINE_BREAK // the quote's markers on the line are read already
                    continue
                }
                p.eq_blank = true
                p.blockquote_idx = 0
            } else if (' ' !== char && '\t' !== char) {
                p.eq_blank = false
            }
            break
        case MAYBE_EQ: {
            /*
             $x$  \(x\)  $$x$$  \[x\]
             held back, nothing written, until the closer is confirmed
            */
            const open    = p.eq_open
            const display = "$$" === open || "\\[" === open
            if ('\\' === p.pending) {
                p.pending = ""
                /* \(x\)  \[x\]
                      ^      ^
                */
                if (')' === char && "\\(" === open ||
                    ']' === char && "\\[" === open
                ) {
                    eq_commit(p)
                    continue
                }
                /* \$ \\ \, — an escaped pair is TeX, never a closer */
                eq_add(p, '\\')
                if ('\n' !== char) {
                    eq_add(p, char)
                    continue
                }
            }
            else if ('$' === p.pending) {
                p.pending = ""
                /* $$x$$
                       ^
                */
                if ("$$" === open) {
                    if ('$' === char) {
                        eq_commit(p)
                        continue
                    }
                    eq_add(p, '$')
                }
                /* $x$?
                     ^ a closer followed by a digit is not one ($x$5): the formula was text
                */
                else {
                    if (is_digit(char)) {
                        p.pending = '$'
                        eq_flush(p)
                    } else {
                        eq_commit(p)
                    }
                    parser_write(p, char)
                    continue
                }
            }
            if (/* No formula is that long: past it, what is held is text */
                p.eq_text.length >= (display ? EQ_DISPLAY_MAX : EQ_INLINE_MAX) ||
                /* A line that opens a block ends the paragraph, and the formula was text.
                   Read from its first character until it is known: $x =\n2y$ is maths,
                   $a\n- b$ is not. A list item stops display maths only when the opener had
                   text after it: Since $$a = b\n- one */
                (p.eq_line !== "" || p.eq_blank && ' ' !== char && '\t' !== char && '\n' !== char) &&
                1 === line_opens(p, char, display, !display || 1 === p.eq_head)
            ) {
                eq_flush(p)
                parser_write(p, char)
                continue
            }
            switch (char) {
            case '\\':
                p.pending = char
                continue
            case '$':
                if ("$$" === open) {
                    p.pending = char
                    continue
                }
                /* $\text{in $x$ units}$ — a $ inside braces is TeX
                               ^
                */
                if ("$" !== open || p.eq_depth > 0) break
                /* $x $ — a closer must follow a non-space: the formula was text
                     ^
                */
                if (p.eq_space) {
                    eq_flush(p)
                    parser_write(p, char)
                } else {
                    p.pending = char
                }
                continue
            /* $5 for `a$b` — code binds tighter than a formula not yet confirmed */
            case '`':
                eq_flush(p)
                parser_write(p, char)
                continue
            /* | $5 | (y$) | — a cell ends at its pipe, and a formula left open in it was text */
            case '|':
                if (idx_of_token(p, TABLE_CELL, 1) === -1) break
                eq_flush(p)
                parser_write(p, char)
                continue
            /* A blank line ends a paragraph, and the line ends a list item, a table row,
               a heading or a quote: a formula left open was text. Only a paragraph's
               formula goes on to the next line. */
            case '\n':
                if (!p.eq_blank && PARAGRAPH === p.tokens[1]) break
                eq_flush(p)
                parser_write(p, char)
                continue
            /* braces, not escaped (\{ is added with its backslash above): never below 0 */
            case '{':
                p.eq_depth += 1
                break
            case '}':
                if (p.eq_depth > 0) p.eq_depth -= 1
                break
            }
            eq_add(p, char)
            continue
        }
        /* Raw URLs */
        case MAYBE_URL:
            /* https://e — nothing is written before the address has begun */
            if (URL_STARTS.includes(p.pending) && is_alnum(char)) {
                add_text(p)
                add_token(p, RAW_URL)
                p.link_depth = 0
                p.pending    = pending_with_char
                p.text       = pending_with_char
                continue
            }
            if (URL_STARTS.some(url => url.startsWith(pending_with_char))) {
                p.pending = pending_with_char
                continue
            }
            p.token = p.tokens[p.len]
            parser_write(p, char)
            continue
        case LINK:
        case IMAGE:
            if (p.pending.startsWith("](")) {
                /*
                [Link](url "title")
                         ^
                */
                const space = SPACE.test(char)
                if ('\n' === char || '|' === char && is_inside(p, TABLE_CELL)) {
                    url_flush(p, char)
                    continue
                }
                /* the character after a backslash is itself, punctuation without the backslash */
                if ('\\' === p.last_char) {
                    if ("" === p.url_in || ">" === p.url_in) p.url += PUNCTUATION.test(char) ? char : '\\' + char
                    p.last_char = ""
                    p.pending  += char
                    continue
                }
                p.last_char = char
                switch (p.url_in) {
                case "":
                    if (')' === char && 0 === p.link_depth) {
                        url_end(p)
                        continue
                    }
                    if ('(' === char) p.link_depth += 1
                    if (')' === char) p.link_depth -= 1
                    if      (space)                          p.url_in = "" === p.url ? "" : " "
                    else if ('<' === char && "" === p.url)   p.url_in = ">"
                    else if ('\\' !== char)                  p.url += char
                    break
                case ">":
                    if      ('>' === char)  p.url_in = " "
                    else if ('\\' !== char) p.url += char
                    break
                case " ":
                    if (')' === char) {
                        url_end(p)
                        continue
                    }
                    if ('"' === char || "'" === char) p.url_in = char
                    else if ('(' === char)            p.url_in = ")"
                    else if (!space) {
                        url_flush(p, char)
                        continue
                    }
                    break
                /* in the title */
                default:
                    if (p.url_in === char) p.url_in = " "
                }
                p.pending += char
                continue
            }
            break
        case RAW_URL:
            /* http://example.com?
                                 ^
            */
            if (SPACE.test(char) || '<' === char || '\\' === char ||
                '|' === char && is_inside(p, TABLE_CELL)
            ) {
                const tail = p.url_tail
                end_raw_url(p, p.pending, 'w' === p.pending[0] ? "http://" : "")
                p.pending  = ""
                p.url_tail = ""
                parser_write(p, tail + char)
            }
            /* https://example.com/docs). — the punctuation at the end is the sentence's, but not
               the parenthesis that closes one of the address */
            else if (')' === char ? 0 === p.link_depth : "(.,;:!?\"'*_~".includes(char)) {
                if ('(' === char) p.link_depth += 1
                p.url_tail += char
            }
            else {
                if (')' === char) p.link_depth -= 1
                p.text    += p.url_tail + char
                p.pending += p.url_tail + char
                p.url_tail = ""
            }
            continue
        case MAYBE_BR:
            /* <br> | <br/> | <br /> */
            if (/^<br *\/?$/.test(p.pending)) {
                if ('>' === char) {
                    add_text(p)
                    p.token = p.tokens[p.len]
                    add_leaf(p, LINE_BREAK)
                    p.last_char = '\n'
                    p.pending = ""
                    continue
                }
                if (' ' === char && p.pending.length < AUTOLINK_MAX) {
                    p.pending = pending_with_char
                    continue
                }
            }
            /* <https://example.com> | <me@example.com> */
            if ('>' === char && !is_inside(p, LINK)) {
                const text  = p.pending.slice(1)
                const email = EMAIL.test(text)
                if (email || AUTOLINK.test(text)) {
                    add_token(p, RAW_URL)
                    p.text = text
                    end_raw_url(p, text, email ? "mailto:" : "")
                    p.pending = ""
                    continue
                }
            }
            else if (!SPACE.test(char) && '<' !== char && '>' !== char &&
                     (p.pending.length > 1 || is_alnum(char)) &&
                     p.pending.length < AUTOLINK_MAX &&
                     !('|' === char && is_inside(p, TABLE_CELL))
            ) {
                p.pending = pending_with_char
                continue
            }
            // Fail
            const rest = p.pending.slice(1) + char
            p.token   = p.tokens[p.len]
            p.text   += '<'
            p.pending = ""
            parser_write(p, rest)
            continue
        }

        /*
        Common checks
        */
        switch (p.pending[0]) {
        /* Escape character */
        case '\\':
            if (p.token === EQUATION_BLOCK ||
                p.token === EQUATION_INLINE ||
                is_inside(p, IMAGE))
                break

            /* Without maths, \( and \[ are escapes like any other */
            if (p.math) {
                /* \(EQUATION_INLINE\)
                    ^ held back until \) (not in text given back twice, see eq_flush)
                */
                if ('(' === char && p.eq_rerun < 2) {
                    eq_hold(p, "\\(")
                    continue
                }
                if ('[' === char) {
                    p.token = MAYBE_EQ_BLOCK
                    p.pending = pending_with_char
                    continue
                }
            }

            switch (char) {
            case '\n':
                // Escaped newline has the same affect as unescaped one
                p.pending = char
                continue
            default:
                p.pending = ""
                p.text += is_alnum(char) ? pending_with_char : char
                continue
            }
        /* Newline */
        case '\n':
            if (table_row_end(p)) {
                p.pending = ""
                parser_write(p, char)
                continue
            }
            if (p.token === EQUATION_BLOCK ||
                p.token === EQUATION_INLINE)
                break

            /* # *a — the line ends a heading, whatever is open in it */
            const block = block_idx(p)
            add_text(p)
            if (0 !== heading_to_level(/** @type {Token} */(p.tokens[block]))) {
                end_tokens_to_len(p, block-1)
                p.token = LINE_START
            } else {
                p.token = LINE_BREAK
            }
            p.pending = ""
            p.blockquote_idx = 0
            parser_write(p, char)
            continue
        /* <br> */
        case '<':
            if (p.token !== EQUATION_BLOCK &&
                p.token !== EQUATION_INLINE &&
                !is_inside(p, IMAGE)
            ) {
                add_text(p)
                p.token = MAYBE_BR
                parser_write(p, char)
                continue
            }
            break
        /* `Code Inline` */
        case '`':
            if (is_inside(p, IMAGE)) break

            if ('`' === char) {
                p.pending = pending_with_char
            } else {
                add_text(p)
                add_token(p, CODE_INLINE)
                const trimmed = ' ' === char || '\n' === char // trim leading space
                p.code_open = p.pending + (trimmed ? char : "")
                p.text = trimmed ? "" : char
                p.pending = ""
            }
            continue
        /* *em* **strong** ~~strike~~ */
        case '_':
        case '*':
        case '~':
            if (p.token === EQUATION_BLOCK ||
                p.token === EQUATION_INLINE)
                break
            if (char === p.pending[0]) {
                /* more than three are text, the first ones written as they come */
                if (p.pending.length < 4) p.pending = pending_with_char
                else p.text += char
                continue
            }
            read_marks(p, char)
            parser_write(p, char)
            continue
        /* ## Heading ## — hashes after a space, alone at the end of the line, are not text */
        case '#':
            if (0 === heading_to_level(/** @type {Token} */(p.token)) || !/^\s?$/.test(text_end(p))) break
            if ('#' === char && !p.pending.endsWith(' ') || ' ' === char) {
                p.pending = pending_with_char
                continue
            }
            if ('\n' !== char) break
            p.pending = ""
            parser_write(p, char)
            continue
        /* &amp; &#38; &#x26; */
        case '&':
            if (p.token === EQUATION_BLOCK ||
                p.token === EQUATION_INLINE)
                break
            if (p.pending.length < 10 && (is_alnum(char) || '#' === char)) {
                p.pending = pending_with_char
                continue
            }
            if (';' === char) {
                p.text += decode_entities(pending_with_char)
                p.pending = ""
                continue
            }
            /* read again: a&https://e.com */
            if (p.pending.length > 1) {
                const rest = p.pending.slice(1) + char
                p.text   += '&'
                p.pending = ""
                parser_write(p, rest)
                continue
            }
            break
        /* | *.tsx | — a cell ends at its pipe, whatever is open in it */
        case '|': {
            const cell = idx_of_token(p, TABLE_CELL, 1)
            if (-1 === cell || cell === p.len) break
            add_text(p)
            end_tokens_to_len(p, cell)
            parser_write(p, char)
            continue
        }
        /* $eq$ | $$eq$$ — without maths, $ is text */
        case '$':
            if (p.math &&
                !is_inside(p, IMAGE) &&
                p.token !== STRIKE &&
                p.token !== EQUATION_BLOCK &&
                "$" === p.pending
            ) {
                /* $$EQUATION_BLOCK$$
                    ^
                */
                if ('$' === char) {
                    p.token = MAYBE_EQ_BLOCK
                    p.pending = pending_with_char
                    continue
                }
                /* $ x — the opener must be followed by a non-space
                    ^
                */
                else if (' ' === char || '\t' === char || '\n' === char) {
                    break
                }
                /* $EQUATION_INLINE$
                    ^ held back until the closer is confirmed: $5 and $10 is text
                */
                else {
                    eq_hold(p, "$")
                    parser_write(p, char)
                    continue
                }
            }
            break
        /* [Image](url) */
        case '[':
            if (p.token === EQUATION_BLOCK ||
                p.token === EQUATION_INLINE)
                break
            /* ![a [b] c](url)
                   ^ a bracket in a description: counted, so its `]` does not end it
            */
            if (is_inside(p, IMAGE)) {
                p.link_depth += 1
                break
            }
            /* a[] */
            if (']' === char) {
                p.text += pending_with_char
                p.pending = ""
                continue
            }
            /* [[1](url)] — one in another may be the link: each is a token, and what is none is text */
            if (p.len - block_idx(p) < INLINE_DEPTH_MAX) {
                add_text(p)
                add_token(p, LINK)
                p.pending = char
                continue
            }
            break
        /* [a *b](url)
                  ^ ends the text, whatever is open in it. A link that holds one is none (CommonMark)
        */
        case ']': {
            let idx = p.len
            while (is_inline(p.tokens[idx]) && LINK !== p.tokens[idx] && IMAGE !== p.tokens[idx]) idx -= 1
            if (!is_inline(p.tokens[idx])) break
            if (IMAGE === p.tokens[idx] && p.link_depth > 0) {
                p.link_depth -= 1
                break
            }
            add_text(p)
            end_tokens_to_len(p, idx)
            if ('(' === char && !p.url_rerun && idx > p.link_none) {
                p.pending    = pending_with_char
                p.link_depth = 0
                p.url        = ""
                p.url_in     = ""
                p.last_char  = ""
            } else {
                url_flush(p, char)
            }
            continue
        }
        /* ![Image](url) */
        case '!':
            if ('[' === char && !is_inside(p, IMAGE)) {
                add_text(p)
                add_token(p, IMAGE)
                p.link_depth = 0
                p.pending = ""
                continue
            }
            break
        /* Trim spaces */
        case ' ':
            if (p.pending.length === 1 && ' ' === char) {
                continue
            }
            break
        }

        /* foo http://...  (www.e.com
        |      ^           ^
           not inside a word, nor right after a $ (GFM: US$http://, $$http://), maths or not,
           nor as the value of an HTML attribute: href="https://
        */
        if ('h' === char || 'w' === char) {
            const prev = p.pending || text_end(p)
            if (!/[A-Za-z0-9$=]$/.test(prev) &&
                !(('"' === prev || "'" === prev) && '=' === text_end(p)) &&
                p.token !== EQUATION_BLOCK &&
                p.token !== EQUATION_INLINE &&
                !is_inside(p, LINK) &&
                !is_inside(p, IMAGE)
            ) {
                p.text   += p.pending
                p.pending = char

                p.token = MAYBE_URL
                continue
            }
        }

        /*
        No check hit. A character that opens nothing is shown at once, not with the next one
        */
        p.text += p.pending
        p.pending = char
        if (TABLE !== p.token && TABLE_ROW !== p.token && !HELD.test(char)) {
            p.text += char
            p.pending = ""
        }
    }

    add_text(p)
}


/**
 * @template T
 * @callback Renderer_Add_Token
 * @param   {T    } data
 * @param   {Token} type
 * @returns {void } */

/**
 * @template T
 * @callback Renderer_End_Token
 * @param   {T    } data
 * @returns {void } */

/**
 * @template T
 * @callback Renderer_Add_Text
 * @param   {T     } data
 * @param   {string} text
 * @returns {void  } */

/**
 * @template T
 * @callback Renderer_Set_Attr
 * @param   {T     } data
 * @param   {Attr  } type
 * @param   {string} value
 * @returns {void  } */

/**
 * The renderer interface.
 * @template T
 * @typedef  {object               } Renderer
 * @property {T                    } data      User data object. Available as first param in callbacks.
 * @property {Renderer_Add_Token<T>} add_token When the tokens starts.
 * @property {Renderer_End_Token<T>} end_token When the token ends.
 * @property {Renderer_Add_Text <T>} add_text  To append text to current token. Can be called multiple times or none.
 * @property {Renderer_Set_Attr <T>} set_attr  Set additional attributes of current token eg. the link url.
 */

/** @typedef {Renderer<any>} Any_Renderer */


/**
 * @typedef  {object} Default_Renderer_Data
 * @property {HTMLElement[]} nodes
 * @property {number       } index
 * @property {string[]     } align - Of the table being written, by column: see {@link ALIGN}
 * @property {number       } cell  - Cells written in its last row
 * @property {HTMLElement[]=} open - Ended {@link UNCLOSED}, still around what they hold, the innermost first
 *
 * @typedef {Renderer          <Default_Renderer_Data>} Default_Renderer
 * @typedef {Renderer_Add_Token<Default_Renderer_Data>} Default_Renderer_Add_Token
 * @typedef {Renderer_End_Token<Default_Renderer_Data>} Default_Renderer_End_Token
 * @typedef {Renderer_Add_Text <Default_Renderer_Data>} Default_Renderer_Add_Text
 * @typedef {Renderer_Set_Attr <Default_Renderer_Data>} Default_Renderer_Set_Attr
 */

/**
 * @param   {HTMLElement     } root
 * @returns {Default_Renderer} */
export function default_renderer(root) {
    return {
        add_token: default_add_token,
        end_token: default_end_token,
        add_text:  default_add_text,
        set_attr:  default_set_attr,
        data    : {
            nodes: /**@type {*}*/([root,,,,,]),
            index: 0,
            align: [],
            cell : 0,
        },
    }
}

/** The marks that can hold another one */
const MARK_TAG = /^(EM|STRONG|S|A|IMG)$/

/**
 * Put what marks never closed hold in their place, the outermost first: a node in many of them
 * moves once.
 * @param   {Default_Renderer_Data} data
 * @returns {void} */
function default_unwrap(data) {
    for (let node; node = data.open?.pop();) {
        /* Under dir="auto" a browser looks for the text's direction again for each node put in,
           unless their parent has a dir of its own: it has one meanwhile. Not for a few nodes:
           a browser walks all the parent holds when its dir changes. */
        const parent = (data.open?.length || node.childNodes.length > 16) && node.parentElement
        const dir = parent && parent.getAttribute("dir")
        if (parent) parent.setAttribute("dir", "ltr")
        node.replaceWith(...node.childNodes)
        if (parent) null === dir ? parent.removeAttribute("dir") : parent.setAttribute("dir", /** @type {string} */(dir))
    }
}

/** @type {Default_Renderer_Add_Token} */
export function default_add_token(data, type) {

    default_unwrap(data)

    /**@type {Element}*/ let parent = data.nodes[data.index]

    /**@type {HTMLElement}*/ let slot

    switch (type) {
    case DOCUMENT: return // document is provided
    case BLOCKQUOTE:    slot = document.createElement("blockquote");break
    case PARAGRAPH:     slot = document.createElement("p")         ;break
    case LINE_BREAK:    slot = document.createElement("br")        ;break
    case RULE:          slot = document.createElement("hr")        ;break
    case HEADING_1:     slot = document.createElement("h1")        ;break
    case HEADING_2:     slot = document.createElement("h2")        ;break
    case HEADING_3:     slot = document.createElement("h3")        ;break
    case HEADING_4:     slot = document.createElement("h4")        ;break
    case HEADING_5:     slot = document.createElement("h5")        ;break
    case HEADING_6:     slot = document.createElement("h6")        ;break
    case ITALIC_AST:
    case ITALIC_UND:    slot = document.createElement("em")        ;break
    case STRONG_AST:
    case STRONG_UND:    slot = document.createElement("strong")    ;break
    case STRIKE:        slot = document.createElement("s")         ;break
    case CODE_INLINE:   slot = document.createElement("code")      ;break
    case RAW_URL:
    case LINK:          slot = document.createElement("a")         ;break
    case IMAGE:         slot = document.createElement("img")       ;break
    case LIST_UNORDERED:slot = document.createElement("ul")        ;break
    case LIST_ORDERED:  slot = document.createElement("ol")        ;break
    case LIST_ITEM:     slot = document.createElement("li")        ;break
    case CHECKBOX:
        let checkbox = slot = document.createElement("input")
        checkbox.type = "checkbox"
        checkbox.disabled = true
        break
    case CODE_BLOCK:
    case CODE_FENCE:
        parent = parent.appendChild(document.createElement("pre"))
        slot   = document.createElement("code")
        break
    case TABLE:
        slot = document.createElement("table")
        data.align = []
        break
    case TABLE_ROW:
        switch (parent.children.length) {
        case 0:
            parent = parent.appendChild(document.createElement("thead"))
            break
        case 1:
            parent = parent.appendChild(document.createElement("tbody"))
            break
        default:
            parent = parent.children[1]
        }
        slot = document.createElement("tr")
        data.cell = 0
        break
    case TABLE_CELL:
        slot = document.createElement(parent.parentElement?.tagName === "THEAD" ? "th" : "td")
        const align = data.align[data.cell++]
        if (align) slot.setAttribute("align", align)
        break
    case EQUATION_BLOCK:  slot = document.createElement("equation-block"); break
    case EQUATION_INLINE: slot = document.createElement("equation-inline"); break
    }

    data.nodes[++data.index] = parent.appendChild(slot)
}

/** @type {Default_Renderer_End_Token} */
export function default_end_token(data) {
    const node = data.nodes[data.index]
    data.index -= 1
    /* What holds the mark may be one never closed too: it ends next, or something is added to it */
    if (node !== data.open?.at(-1) || !MARK_TAG.test(data.nodes[data.index].tagName)) default_unwrap(data)
}

/** @type {Default_Renderer_Add_Text} */
export function default_add_text(data, text) {
    default_unwrap(data)
    data.nodes[data.index].appendChild(document.createTextNode(text))
}

/** @type {Default_Renderer_Set_Attr} */
export function default_set_attr(data, type, value) {
    const node = data.nodes[data.index]
    if (UNCLOSED === type) {
        /* A display block that was not maths: $$ as written, \[ as the escaped bracket it was, [ */
        if ("EQUATION-BLOCK" === node.tagName) value = ("\\[" === value ? "[" : value) + "\n"
        /* The text before goes in the same node: a browser looks through all those beside an
           element it removes. Not a long one, which would be copied each time. */
        for (;;) {
            const prev = /** @type {Text | null} */(node.previousSibling)
            if (3 !== prev?.nodeType || prev.data.length > 1000) break
            value = prev.data + value
            prev.remove()
        }
        node.before(value)
        const open = data.open ??= []
        open.push(node)
        /* Text at once, but for a mark that holds many nodes: the one it is in may end next */
        if (!MARK_TAG.test(node.tagName) || open.length < 2 && node.childNodes.length < 256) default_unwrap(data)
        return
    }
    if (ALIGN === type) {
        data.align = value.split(",")
        const cells = node.children[0].children[0].children
        data.align.forEach((align, i) => {
            if (align && cells[i]) cells[i].setAttribute("align", align)
        })
        return
    }
    node.setAttribute(attr_to_html_attr(type), value)
}


/**
 * @typedef {undefined} Logger_Renderer_Data
 *
 * @typedef {Renderer          <Logger_Renderer_Data>} Logger_Renderer
 * @typedef {Renderer_Add_Token<Logger_Renderer_Data>} Logger_Renderer_Add_Token
 * @typedef {Renderer_End_Token<Logger_Renderer_Data>} Logger_Renderer_End_Token
 * @typedef {Renderer_Add_Text <Logger_Renderer_Data>} Logger_Renderer_Add_Text
 * @typedef {Renderer_Set_Attr <Logger_Renderer_Data>} Logger_Renderer_Set_Attr
 */

/** @returns {Logger_Renderer} */
export function logger_renderer() {
    return {
        data:      undefined,
        add_token: logger_add_token,
        end_token: logger_end_token,
        add_text:  logger_add_text,
        set_attr:  logger_set_attr,
    }
}

/** @type {Logger_Renderer_Add_Token} */
export function logger_add_token(data, type) {
    console.log("add_token:", token_to_string(type))
}

/** @type {Logger_Renderer_End_Token} */
export function logger_end_token(data) {
    console.log("end_token")
}

/** @type {Logger_Renderer_Add_Text} */
export function logger_add_text(data, text) {
    console.log('add_text: "%s"', text)
}

/** @type {Logger_Renderer_Set_Attr} */
export function logger_set_attr(data, type, value) {
    console.log('set_attr: %s="%s"', attr_to_html_attr(type), value)
}
