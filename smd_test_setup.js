import * as t      from "node:test"
import * as assert from "node:assert/strict"

import * as smd    from "./smd.js"

/**
 * @typedef {(string | Test_Renderer_Node)[]} Children
 * @typedef {Map<Test_Renderer_Node, Test_Renderer_Node>} Parent_Map
 * @typedef {{[key in smd.Attr]?: string}} Node_Attrs
 *
 * @typedef  {object} Test_Renderer_Data
 * @property {Test_Renderer_Node} root
 * @property {Test_Renderer_Node} node
 * @property {Parent_Map        } parent_map
 *
 * @typedef  {object} Test_Renderer_Node
 * @property {smd.Token  } type
 * @property {Children   } children
 * @property {Node_Attrs=} attrs
 *
 * @typedef {smd.Renderer          <Test_Renderer_Data>} Test_Renderer
 * @typedef {smd.Renderer_Add_Token<Test_Renderer_Data>} Test_Add_Token
 * @typedef {smd.Renderer_End_Token<Test_Renderer_Data>} Test_End_Token
 * @typedef {smd.Renderer_Add_Text <Test_Renderer_Data>} Test_Add_Text
 * @typedef {smd.Renderer_Set_Attr <Test_Renderer_Data>} Test_Set_Attr
 */

/** @returns {Test_Renderer} */
function test_renderer() {
    /** @type {Test_Renderer_Node} */
    const root = {
        type    : smd.Token.Document,
        children: []
    }
    return {
        add_token: test_renderer_add_token,
        end_token: test_renderer_end_token,
        set_attr : test_renderer_set_attr,
        add_text : test_renderer_add_text,
        data     : {
            parent_map: new Map(),
            root      : root,
            node      : root,
        },
    }
}
/** @type {Test_Add_Token} */
function test_renderer_add_token(data, type) {
    /** @type {Test_Renderer_Node} */
    const node = {type, children: []}
    data.node.children.push(node)
    data.parent_map.set(node, data.node)
    data.node = node
}
/** @type {Test_Add_Text} */
function test_renderer_add_text(data, text) {
    if (typeof data.node.children[data.node.children.length - 1] === "string") {
        data.node.children[data.node.children.length - 1] += text
    } else {
        data.node.children.push(text)
    }
}
/** @type {Test_End_Token} */
function test_renderer_end_token(data) {
    const parent = data.parent_map.get(data.node)
    assert.notEqual(parent, undefined, "Parent not found")
    data.node = /** @type {Test_Renderer_Node} */(parent)
}
/** @type {Test_Set_Attr} */
function test_renderer_set_attr(data, type, value) {
    if (data.node.attrs === undefined) {
        data.node.attrs = {[type]: value}
    } else {
        data.node.attrs[type] = value
    }
}

/** @type {Test_Renderer_Node} */
export const BR = {
    type    : smd.Token.Line_Break,
    children: []
}

const ANSI_GRAY   = "\u001b[30m"
const ANSI_RED    = "\u001b[31m"
const ANSI_GREEN  = "\u001b[32m"
const ANSI_PURPLE = "\u001b[35m"
const ANSI_CYAN   = "\u001b[36m"
const ANSI_RESET  = "\u001b[0m"

/**
 * @param {number} len
 * @param {number} h
 * @returns {string} */
function compare_pad(len, h) {
    let txt = ""
    if (h < 0) {
        txt += ANSI_RED
    } else if (h > 0) {
        txt += ANSI_GREEN
    } else {
        txt += ANSI_GRAY
    }
    for (let i = 0; i <= len; i += 1) {
        txt += ": "
    }
    txt += ANSI_RESET
    return txt
}

/**
 * @param {string  } text
 * @param {string[]} lines
 * @param {number  } len
 * @param {number} h
 * @returns {void  } */
function compare_push_text(text, lines, len, h) {
    lines.push(compare_pad(len, h) + JSON.stringify(text))
}

/**
 * @param {Test_Renderer_Node} node
 * @param {string[]} lines
 * @param {number} len
 * @param {number} h
 * @returns {void} */
function compare_push_node(node, lines, len, h) {
    compare_push_type(node.type, lines, len, h)
    for (const child of node.children) {
        if (typeof child === "string") {
            compare_push_text(child, lines, len + 1, h)
        } else {
            compare_push_node(child, lines, len + 1, h)
        }
    }
}

/**
 * @param {smd.Token} type
 * @param {string[]} lines
 * @param {number} len
 * @param {number} h
 * @returns {void} */
function compare_push_type(type, lines, len, h) {
    lines.push(compare_pad(len, h) + ANSI_CYAN + smd.token_to_string(type) + ANSI_RESET)
}

/**
 * @param {string | Test_Renderer_Node | undefined} actual
 * @param {string | Test_Renderer_Node | undefined} expected
 * @param {string[]} lines
 * @param {number} len
 * @returns {boolean} */
function compare_child(actual, expected, lines, len) {
    if (actual === undefined) {
        if (expected === undefined) return true

        if (typeof expected === "string") {
            compare_push_text(expected, lines, len, -1)
        } else {
            compare_push_node(expected, lines, len, -1)
        }

        return false
    }

    if (expected === undefined) {
        if (typeof actual === "string") {
            compare_push_text(actual, lines, len, +1)
        } else {
            compare_push_node(actual, lines, len, +1)
        }

        return false
    }

    if (typeof actual === "string") {
        if (typeof expected === "string") {
            if (actual === expected) {
                compare_push_text(expected, lines, len, 0)
                return true
            }

            compare_push_text(actual,   lines, len, +1)
            compare_push_text(expected, lines, len, -1)
            return false
        }

        compare_push_text(actual, lines, len, +1)
        compare_push_node(expected, lines, len, -1)
        return false
    }

    if (typeof expected === "string") {
        compare_push_text(expected, lines, len, -1)
        compare_push_node(actual, lines, len, +1)
        return false
    }

    if (actual.type === expected.type) {
        compare_push_type(actual.type, lines, len, 0)
    } else {
        compare_push_type(actual.type, lines, len, +1)
        compare_push_type(expected.type, lines, len, -1)
        return false
    }

    let attrs_str_actual   = attrs_to_string(actual.attrs)
    let attrs_str_expected = attrs_to_string(expected.attrs)
    if (attrs_str_actual !== attrs_str_expected) {
        compare_push_text(attrs_str_actual,   lines, len + 1, +1)
        compare_push_text(attrs_str_expected, lines, len + 1, -1)
        return false
    }

    return compare_children(actual.children, expected.children, lines, len + 1)
}

/**
@param   {Node_Attrs|undefined} attrs
@returns {string} */
function attrs_to_string(attrs) {
    let txt = '('
    if (attrs) {
        let entries = /** @type {[string, string][]} */(Object.entries(attrs))
        for (let i = 0; i < entries.length; i++) {
            let [key, value] = entries[i]
            txt += smd.attr_to_html_attr(/** @type {*} */(+key))
            txt += '='
            txt += value
            if (i < entries.length-1) {
                txt += ', '
            }
        }
    }
    txt += ')'
    return txt
}

/**
 * @param {Children} children
 * @param {Children} expected_children
 * @param {string[]} lines
 * @param {number} len
 * @returns {boolean} */
function compare_children(children, expected_children, lines, len) {
    let result = true

    let i = 0
    for (; i < children.length; i += 1) {
        result = compare_child(children[i], expected_children[i], lines, len) && result
    }

    for (; i < expected_children.length; i += 1) {
        compare_child(undefined, expected_children[i], lines, len)
        result = false
    }

    return result
}

/**
 * @param   {string} str
 * @returns {string} */
function display_whitespace(str) {
    let txt = ""
    for (let i = 0; i < str.length; i += 1) {
        let c = str[i]
        switch (c) {
        case ' ':  txt += ANSI_GRAY + "·"   + ANSI_RESET ;break
        case '\n': txt += ANSI_GRAY + "↵\n" + ANSI_RESET ;break
        case '\r': txt += ANSI_GRAY + "↵"   + ANSI_RESET ;break
        case '\t': txt += ANSI_GRAY + "⇥"   + ANSI_RESET ;break
        default:
            if (c < ' ') {
                txt += ANSI_GRAY+"\\x"+c.charCodeAt(0).toString(16).padStart(2, '0')+ANSI_RESET
            } else {
                txt += c
            }
        }
    }
    return txt
}

/**
 * @param {Children} children
 * @param {Children} expected_children
 * @param {string  } markdown
 * @returns {void} */
function assert_children(children, expected_children, markdown) {

    /** @type {string[]} */
    let lines = []
    
    if (!compare_children(children, expected_children, lines, 0)) {
        let stl = Error.stackTraceLimit
        Error.stackTraceLimit = 0
        let e = new Error(
            ANSI_RED+"Children not equal\n"+ANSI_RESET+
            ANSI_PURPLE+"Input:\n"+ANSI_RESET+
            display_whitespace(markdown)+
            "\n"+
            ANSI_PURPLE+"Tokens:\n"+ANSI_RESET+
            lines.join("\n")+
            "\n"
        )
        Error.stackTraceLimit = stl
        throw e
    }
}

/**
 * @param {string  } title
 * @param {string  } markdown
 * @param {Children} expected_children
 * @param {smd.Parser_Options=} options
 * @returns {void}
 */
export function test_single_write(title, markdown, expected_children, options) {
    t.test(title + ";", () => {
        const renderer = test_renderer()
        const parser = smd.parser(renderer, options)

        smd.parser_write(parser, markdown)
        smd.parser_end(parser)

        assert_children(renderer.data.root.children, expected_children, markdown)
    })

    t.test(title + "; by_char;", () => {
        const renderer = test_renderer()
        const parser = smd.parser(renderer, options)

        for (const char of markdown) {
            smd.parser_write(parser, char)
        }
        smd.parser_end(parser)

        assert_children(renderer.data.root.children, expected_children, markdown)
    })
}

/**
 * Check every possible boundary between two streaming chunks.
 * @param {string} title
 * @param {string} markdown
 * @param {Children} expected_children
 * @param {smd.Parser_Options=} options
 * @returns {void}
 */
export function test_chunked_write(title, markdown, expected_children, options) {
    t.test(title + "; every two-chunk split;", () => {
        for (let split = 1; split < markdown.length; split += 1) {
            const renderer = test_renderer()
            const parser = smd.parser(renderer, options)

            smd.parser_write(parser, markdown.slice(0, split))
            smd.parser_write(parser, markdown.slice(split))
            smd.parser_end(parser)

            assert_children(renderer.data.root.children, expected_children, markdown)
        }
    })
}

/**
 * Write the markdown char by char within a time budget: for inputs whose cost must stay
 * linear. The budget is far above the time expected, so that only a blow-up fails.
 * @param {string} title
 * @param {string} markdown
 * @param {number} max_ms
 * @param {smd.Parser_Options=} options
 * @returns {void}
 */
export function test_time(title, markdown, max_ms, options) {
    t.test(title + "; within " + max_ms + "ms;", () => {
        const renderer = test_renderer()
        const parser = smd.parser(renderer, options)

        const begin = performance.now()
        for (const char of markdown) {
            smd.parser_write(parser, char)
        }
        smd.parser_end(parser)
        const ms = performance.now() - begin

        assert.ok(ms < max_ms, "took " + ms.toFixed(0) + "ms for " + markdown.length + " characters")
    })
}

/**
 * Write the chunks one after another and check what the renderer was given after each:
 * what a stream shows while it is still running. A `null` chunk ends the parser.
 * @param {string} title
 * @param {[string | null, Children][]} steps
 * @param {smd.Parser_Options=} options
 * @returns {void}
 */
export function test_steps(title, steps, options) {
    t.test(title + "; step by step;", () => {
        const renderer = test_renderer()
        const parser = smd.parser(renderer, options)

        let markdown = ""
        for (const [chunk, expected_children] of steps) {
            if (chunk === null) {
                smd.parser_end(parser)
            } else {
                markdown += chunk
                smd.parser_write(parser, chunk)
            }
            assert_children(renderer.data.root.children, expected_children, markdown)
        }
    })
}

/**
 * Write the markdown whole, char by char and at every two-chunk split, each time to a new
 * renderer, and check that renderer after parser_end.
 * @template {smd.Any_Renderer} R
 * @param {string             } title
 * @param {string             } markdown
 * @param {() => R            } make
 * @param {(renderer: R, how: string) => void} check
 * @param {smd.Parser_Options=} options
 * @returns {void}
 */
export function test_every_write(title, markdown, make, check, options) {
    t.test(title + "; whole, by_char, every two-chunk split;", () => {
        /** @type {[string, string[]][]} */
        const writes = [["whole", [markdown]], ["by_char", [...markdown]]]
        for (let split = 1; split < markdown.length; split += 1) {
            writes.push(["split at " + split, [markdown.slice(0, split), markdown.slice(split)]])
        }
        for (const [how, chunks] of writes) {
            const renderer = make()
            const parser = smd.parser(renderer, options)
            for (const chunk of chunks) smd.parser_write(parser, chunk)
            smd.parser_end(parser)
            check(renderer, how)
        }
    })
}

/*
 A DOM small enough for default_renderer: elements, text nodes, and the HTML they make.
*/
/** @param {Fake_Element | Fake_Text} node */
function remove_child(node) {
    const nodes = node.parentElement?.childNodes
    if (nodes) nodes.splice(nodes.indexOf(node), 1)
    node.parentElement = null
}
export class Fake_Text {
    /** @param {string} text */
    constructor(text) {
        this.text = text
        /** @type {Fake_Element | null} */
        this.parentElement = null
    }
    get textContent() { return this.text }
    get data()        { return this.text }
    get nodeType()    { return 3 }
    remove() { remove_child(this) }
    get outerHTML()   { return this.text }
}
export class Fake_Element {
    /** @param {string} tag */
    constructor(tag) {
        this.tagName = tag.toUpperCase()
        /** @type {(Fake_Element | Fake_Text)[]} */
        this.childNodes = []
        /** @type {Fake_Element | null} */
        this.parentElement = null
        /** @type {Map<string, string>} */
        this.attrs = new Map()
        this.type = ""
        this.disabled = false
    }
    get nodeType() { return 1 }
    get previousSibling() {
        const nodes = this.parentElement?.childNodes ?? []
        return nodes[nodes.indexOf(this) - 1] ?? null
    }
    get children() {
        return this.childNodes.filter(node => node instanceof Fake_Element)
    }
    /** @template {Fake_Element | Fake_Text} N @param {N} node @returns {N} */
    appendChild(node) {
        node.parentElement = this
        this.childNodes.push(node)
        return node
    }
    /** @param {string} name @param {string} value */
    setAttribute(name, value) { this.attrs.set(name, value) }
    /** @param {string} name */
    getAttribute(name) { return this.attrs.get(name) ?? null }
    /** @param {string} name */
    removeAttribute(name) { this.attrs.delete(name) }
    /** @param {string} text */
    before(text) {
        const parent = this.parentElement
        if (null === parent) return
        const node = new Fake_Text(text)
        node.parentElement = parent
        parent.childNodes.splice(parent.childNodes.indexOf(this), 0, node)
    }
    /** @param {...(Fake_Element | Fake_Text | string)} nodes */
    replaceWith(...nodes) {
        const parent = this.parentElement
        if (null === parent) return
        const added = nodes.map(node => typeof node === "string" ? new Fake_Text(node) : node)
        for (const node of added) {
            remove_child(node)
            node.parentElement = parent
        }
        parent.childNodes.splice(parent.childNodes.indexOf(this), 1, ...added)
        this.parentElement = null
    }
    /** @returns {string} */
    get textContent() { return this.childNodes.map(node => node.textContent).join("") }
    /** @returns {string} */
    get innerHTML()   { return this.childNodes.map(node => node.outerHTML).join("") }
    /** @returns {string} */
    get outerHTML() {
        const tag = this.tagName.toLowerCase()
        const attrs = [...this.attrs].map(([name, value]) => " " + name + "=\"" + value + "\"")
        const open = "<" + tag + attrs.join("") + ">"
        return ["br", "hr", "img", "input"].includes(tag) ? open : open + this.innerHTML + "</" + tag + ">"
    }
}

/**
 * Render the markdown with smd's default_renderer into a small fake DOM, written whole, char
 * by char and at every two-chunk split, and compare the HTML it makes.
 * @param {string             } title
 * @param {string             } markdown
 * @param {string             } expected_html
 * @param {smd.Parser_Options=} options
 * @returns {void}
 */
export function test_default_renderer(title, markdown, expected_html, options) {
    /** @type {*} */
    const global = globalThis
    /** @type {Fake_Element} */
    let root = new Fake_Element("div")
    test_every_write(title + "; default renderer", markdown, () => {
        root = new Fake_Element("div")
        global.document = {
            /** @param {string} tag */  createElement : (tag)  => new Fake_Element(tag),
            /** @param {string} text */ createTextNode: (text) => new Fake_Text(text),
        }
        return smd.default_renderer(/** @type {*} */(root))
    }, (_renderer, how) => {
        delete global.document
        assert.equal(root.innerHTML, expected_html, how)
    }, options)
}
