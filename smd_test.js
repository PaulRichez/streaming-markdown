import * as assert from "node:assert/strict"
import * as t from "node:test"
import * as smd from "./smd.js"
import * as min from "./smd_min_entry.js"

import {test_single_write, test_chunked_write, test_steps, test_time, test_every_write,
    test_default_renderer, Fake_Element, Fake_Text, BR} from "./smd_test_setup.js"

for (let level = 1; level <= 6; level += 1) {

    let heading = smd.heading_from_level(level)
    let hashes = "#".repeat(level)

    test_single_write(`Heading_${level}`,
        hashes+" "+"foo",
        [{
            type    : heading,
            children: ["foo"]
        }]
    )

    test_single_write(`Heading_${level} with Line Italic`,
        hashes+" foo *bar*",
        [{
            type    : heading,
            children: ["foo ", {
                type    : smd.Token.Italic_Ast,
                children: ["bar"]
            }]
        }]
    )

    test_single_write(`Heading_${level} after line break`,
        "\n"+hashes+" "+"foo",
        [{
            type    : heading,
            children: ["foo"]
        }]
    )

    test_single_write(`Heading_${level} ended after newline`,
        hashes+" "+"foo"+"\n"+
        "bar",
        [{
            type    : heading,
            children: ["foo"]
        }, {
            type    : smd.Token.Paragraph,
            children: ["bar"],
        }]
    )

    test_single_write(`Heading_${level} after heading`,
        "# foo"+"\n"+
        hashes+" "+"bar",
        [{
            type    : smd.Token.Heading_1,
            children: ["foo"]
        }, {
            type    : heading,
            children: ["bar"],
        }]
    )
}

test_single_write("Newline",
    "foo\nbar",
    [{
        type    : smd.Token.Paragraph,
        children: ["foo", BR, "bar"],
    }]
)

test_single_write("Newline with Italic",
    "*a\nb*",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Italic_Ast,
            children: ["a", BR, "b"]
        }],
    }]
)

test_single_write("Escaped Newline",
    "a\\\nb",
    [{
        type    : smd.Token.Paragraph,
        children: ["a", BR, "b"],
    }]
)

for (let br of ["<br>", "<br/>", "<br />"]) {
    test_single_write("Line Break ("+br+")",
        "a"+br+"b",
        [{
            type    : smd.Token.Paragraph,
            children: ["a", BR, "b"],
        }]
    )

    test_single_write("Line Break with Italic ("+br+")",
        "*a"+br+"b*",
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Italic_Ast,
                children: ["a", BR, "b"]
            }],
        }]
    )

    test_single_write("Escaped Line Break ("+br+")",
        "a\\"+br+"b",
        [{
            type    : smd.Token.Paragraph,
            children: ["a"+br+"b"],
        }]
    )
}

for (let br of ["<bra>", "<br//>", "<b"]) {
    test_single_write("Wrong Line Break ("+br+")",
        "a"+br+"b",
        [{
            type    : smd.Token.Paragraph,
            children: ["a"+br+"b"],
        }]
    )
}


test_single_write("Paragraphs",
    "foo\n\nbar",
    [{
        type    : smd.Token.Paragraph,
        children: ["foo"],
    }, {
        type    : smd.Token.Paragraph,
        children: ["bar"],
    }]
)

test_single_write("Paragraph trim leading spaces",
    "  foo",
    [{
        type    : smd.Token.Paragraph,
        children: ["foo"],
    }]
)

test_single_write("Trim too many spaces",
    "foo       bar",
    [{
        type    : smd.Token.Paragraph,
        children: ["foo bar"],
    }]
)

test_single_write("Trim too many spaces in italic",
    "*foo       bar*",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Italic_Ast,
            children: ["foo bar"]
        }],
    }]
)

for (const c of ["*", "-", "_"]) {
    for (let l = 3; l <= 6; l += 1) {
        let rule = ""
        for (let i = 0; i < l; i += 1) {
            if (i % 2 === 0) {
                rule += " " // mix in some spaces
            }
            rule += c
        }

        test_single_write('Horizontal Rule "'+rule+'"',
            rule,
            [{
                type    : smd.Token.Rule,
                children: []
            }]
        )

        test_single_write("Text after Horizontal Rule",
            rule+"\n"+
            "foo",
            [{
                type    : smd.Token.Rule,
                children: []
            }, {
                type    : smd.Token.Paragraph,
                children: ["foo"],
            }]
        )

        test_single_write("Horizontal Rule after list",
            "- foo\n"+
            rule,
            [{
                type    : smd.Token.List_Unordered,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["foo"],
                }]
            }, {
                type    : smd.Token.Rule,
                children: []
            }]
        )
    }
}

/* A rule's line is held until its end, and stays linear: reading the first character of that
   growing line on every character made a 200 KB rule take 7.5 s */
test_time("Horizontal Rule of 200 KB",
    "-".repeat(200000) + "\n", 500)
test_time("Horizontal Rule of 200 KB after a paragraph",
    "x\n" + "*".repeat(200000) + "\nfoo", 500)
test_time("A rule's line of 200 KB that ends as text",
    "_".repeat(200000) + "x\n", 500)
test_time("Horizontal Rule of 200 KB ending a display block",
    "$$\nx\n" + "-".repeat(200000) + "\n", 500)
test_single_write("Horizontal Rule of 20 KB",
    "-".repeat(20000),
    [{type: smd.Token.Rule, children: []}])

for (let l = 1; l <= 4; l += 1) {
    const c = '`'.repeat(l)

    test_single_write("Code Inline" + " - "+l+" backticks",
        c + "a" + c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Code_Inline,
                children: ["a"]
            }],
        }]
    )

    test_single_write("Code Inline trims spaces" + " - "+l+" backticks",
        c + " a " + c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Code_Inline,
                children: ["a"]
            }],
        }]
    )

    test_single_write("Code Inline x2" + " - "+l+" backticks",
        c+"a"+c+" "+c+"b"+c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Code_Inline,
                children: ["a"]
            }, " ", {
                type    : smd.Token.Code_Inline,
                children: ["b"]
            }],
        }]
    )

    test_single_write("Escaped backtick before Code Inline"+" - "+l+" backticks",
        "\\`"+c+"a"+c+"b`c`",
        [{
            type    : smd.Token.Paragraph,
            children: [
                "`", {
                    type    : smd.Token.Code_Inline,
                    children: ["a"],
                }, "b", {
                    type    : smd.Token.Code_Inline,
                    children: ["c"],
                },
            ],
        }],
    )

    if (l > 1) {
        let m = '`'.repeat(l - 1)

        test_single_write("Code ` Inline" + " - "+l+" backticks",
        c + "a"+m+"b" + c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Code_Inline,
                children: ["a"+m+"b"]
            }],
        }])
    }
}

for (let l = 1; l <= 2; l += 1) {
    let c = '`'.repeat(l)

    test_single_write("Code with newline" + " - "+l+" backticks",
        c+"a\nb"+c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Code_Inline,
                children: ["a b"]
            }],
        }]
    )

    test_single_write("Code with two newlines"+" - "+l+" backticks",
        c+"a"+"\n"+
        "\n"+
        "b"+c+"c"+c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Code_Inline,
                attrs   : {[smd.Attr.Unclosed]: c},
                children: ["a"]
            }],
        }, {
            type    : smd.Token.Paragraph,
            children: ["b", {
                type    : smd.Token.Code_Inline,
                children: ["c"],
            }],
        }],
    )

    test_single_write("Unfinished code in a list"+" - "+l+" backticks",
        "- "+c+"a\n"+
        "- "+c+"b"+c+"c",
        [{
            type    : smd.Token.List_Unordered,
            children: [{
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Code_Inline,
                    attrs   : {[smd.Attr.Unclosed]: c},
                    children: ["a"]
                }],
            }, {
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Code_Inline,
                    children: ["b"],
                }, "c"],
            }],
        }],
    )
}

{
    const markdown = "# Test start\n\n```\nthis is a\nmultiline code\nfunction_call(```\ncode should end after this\n```\n\nPost-code text"
    const expected = [{
        type    : smd.Token.Heading_1,
        children: ["Test start"],
    }, {
        type    : smd.Token.Code_Fence,
        children: ["this is a\nmultiline code\nfunction_call(```\ncode should end after this"],
    }, {
        type    : smd.Token.Paragraph,
        children: ["Post-code text"],
    }]
    test_single_write("Code_Fence issue #40", markdown, expected)
    test_chunked_write("Code_Fence issue #40", markdown, expected)
}

for (let l = 3; l <= 5; l += 1) {

    let fence      = '`'.repeat(l)
    let fence_less = '`'.repeat(l - 1)
    let fence_more = '`'.repeat(l + 1)

    test_single_write("Empty Code_Fence:"+l,
        fence+"\n"+fence,
        [{
            type    : smd.Token.Code_Fence,
            children: []
        }]
    )

    test_single_write("Code_Fence:"+l,
        fence+"\nfoo\n"+fence,
        [{
            type    : smd.Token.Code_Fence,
            children: ["foo"]
        }]
    )

    for (const prefix of ["function_call(", "x", " x", "\nfunction_call("]) {
        const markdown = fence+"\n"+prefix+fence+"\nstill code\n"+fence+"\n\nPost-code text"
        const expected = [{
            type    : smd.Token.Code_Fence,
            children: [prefix+fence+"\nstill code"],
        }, {
            type    : smd.Token.Paragraph,
            children: ["Post-code text"],
        }]
        const title = "Code_Fence:"+l+" mid-line fence after "+JSON.stringify(prefix)
        test_single_write(title, markdown, expected)
        test_chunked_write(title, markdown, expected)
    }

    test_single_write("Code_Fence:"+l+" after paragraph",
        "a"+"\n"+
        fence+"\n"+
        "b"+"\n"+
        fence,
        [{
            type    : smd.Token.Paragraph,
            children: ["a"],
        }, {
            type    : smd.Token.Code_Fence,
            children: ["b"],
        }],
    )

    test_single_write("Code_Fence:"+l+" after heading",
        "# a"+"\n"+
        fence+"\n"+
        "b"+"\n"+
        fence,
        [{
            type    : smd.Token.Heading_1,
            children: ["a"],
        }, {
            type    : smd.Token.Code_Fence,
            children: ["b"],
        }],
    )

    test_single_write("Code_Fence:"+l+" space before close",
        fence+"\nfoo\n "+fence,
        [{
            type    : smd.Token.Code_Fence,
            children: ["foo"]
        }]
    )

    test_single_write("Code_Fence:"+l+" with language",
        fence+"js\nfoo\n"+fence,
        [{
            type    : smd.Token.Code_Fence,
            children: ["foo"],
            attrs   : {[smd.Attr.Lang]: "js"},
        }],
    )

    test_single_write("Code_Fence:"+l+" escaped backticks",
        fence+"\n"+fence_less+"\n"+fence,
        [{
            type    : smd.Token.Code_Fence,
            children: [fence_less],
        }],
    )

    test_single_write("Code_Fence:"+l+" - bad_end_fence:less",
        fence+"\n"+
        fence_less+"\n"+
        fence,
        [{
            type    : smd.Token.Code_Fence,
            children: [fence_less],
        }],
    )

    test_single_write("Code_Fence:"+l+" - bad_end_fence:more",
        fence+"\n"+
        fence_more+"\n"+
        fence,
        [{
            type    : smd.Token.Code_Fence,
            children: [fence_more],
        }],
    )

    test_single_write("Code_Fence:"+l+" - bad_end_fence:char",
        fence+"\n"+
        fence+"b"+"\n"+
        fence,
        [{
            type    : smd.Token.Code_Fence,
            children: [fence+"b"]
        }],
    )

    test_single_write("Code_Fence:"+l+" - bad_end_fence:space",
        fence+"\n"+
        "`".padStart(l)+"\n"+
        fence,
        [{
            type    : smd.Token.Code_Fence,
            children: ["`".padStart(l)],
        }],
    )

    test_single_write("Multiple Code Fence:"+l+" should be separated",
        `${fence}\nFoo\n${fence}\n\nBar\n\n${fence}\nBaz\n${fence}`,
        [{
            type    : smd.Token.Code_Fence,
            children: ["Foo"],
        }, {
            type    : smd.Token.Paragraph,
            children: ["Bar"],
        }, {
            type    : smd.Token.Code_Fence,
            children: ["Baz"],
        }],
    )

    test_single_write("Nested Code Fence:"+l,
        `${fence_more}\nbefore\n${fence}js\nsome js\n${fence}\n${fence_more}`,
        [{
            type    : smd.Token.Code_Fence,
            children: [`before\n${fence}js\nsome js\n${fence}`],
        }],
    )
}


for (const indent of [
    "    ",
    "   \t",
    "  \t",
    " \t",
    "\t",
]) {
    const escaped_indent = indent.replace(/\t/g, "\\t")

    test_single_write("Code_Block; indent: '"+escaped_indent+"'",
        indent + "  foo",
        [{
            type    : smd.Token.Code_Block,
            children: ["  foo"]
        }]
    )

    test_single_write("Code_Block multiple lines; indent: '"+escaped_indent+"'",
        indent + "foo\n" +
        indent + "bar",
        [{
            type    : smd.Token.Code_Block,
            children: ["foo\nbar"]
        }]
    )

    test_single_write("Code_Block end; indent: '"+escaped_indent+"'",
        indent+"foo\n" +
        "bar",
        [{
            type    : smd.Token.Code_Block,
            children: ["foo"]
        }, {
            type    : smd.Token.Paragraph,
            children: ["bar"]
        }]
    )
}


for (const {c, italic, strong} of [{
    c: "*",
    italic: smd.Token.Italic_Ast,
    strong: smd.Token.Strong_Ast,
}, {
    c: "_",
    italic: smd.Token.Italic_Und,
    strong: smd.Token.Strong_Und,
}]) {
    /* an underscore inside a word is a letter */
    const s = c === "_" ? " " : ""
    const case_1 = ""+c+c+"bold"+s+c+"bold>em"+c+c+c+""
    const case_2 = ""+c+c+c+"bold>em"+c+s+"bold"+c+c+""
    const case_3 = ""+c+"em"+s+c+c+"em>bold"+c+c+c+""
    const case_4 = ""+c+c+c+"bold>em"+c+c+s+"em"+c+""

    test_single_write("Italic & Bold \""+case_1+"\'",
        case_1,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : strong,
                children: ["bold"+s, {
                    type    : italic,
                    children: ["bold>em"]
                }]
            }]
        }]
    )

    test_single_write("Italic & Bold \""+case_2+"\'",
        case_2,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : strong,
                children: [{
                    type    : italic,
                    children: ["bold>em"]
                },
                s+"bold"]
            }]
        }]
    )

    test_single_write("Italic & Bold \""+case_3+"\'",
        case_3,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : italic,
                children: ["em"+s, {
                    type    : strong,
                    children: ["em>bold"]
                }]
            }]
        }]
    )

    test_single_write("Italic & Bold \""+case_4+"\'",
        case_4,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : strong,
                children: [{
                    type    : italic,
                    children: ["bold>em"]
                }]
            }, {
                type    : italic,
                children: [s+"em"]
            }]
        }]
    )
}

for (const {type, c} of [
    {type: smd.Token.Italic_Ast, c: "*" },
    {type: smd.Token.Italic_Und, c: "_" },
    {type: smd.Token.Strong_Ast, c: "**"},
    {type: smd.Token.Strong_Und, c: "__"},
    {type: smd.Token.Strike    , c: "~~"},
]) {
    let e = ""
    for (const char of c) {
        e += "\\" + char
    }

    test_single_write(smd.token_to_string(type),
        c + "foo" + c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : type,
                children: ["foo"]
            }]
        }]
    )

    test_single_write(smd.token_to_string(type) + " space after begin",
        "a " + c + " b" + c,
        [{
            type    : smd.Token.Paragraph,
            children: ["a " + c + " b" + c]
        }]
    )

    test_single_write(smd.token_to_string(type) + " with Code",
        c + "`foo`" + c,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : type,
                children: [{
                    type    : smd.Token.Code_Inline,
                    children: ["foo"]
                }]
            }]
        }]
    )

    test_single_write(smd.token_to_string(type) + " new Paragraph",
        "foo\n\n"+
        c + "bar" + c,
        [{
            type    : smd.Token.Paragraph,
            children: ["foo"],
        }, {
            type    : smd.Token.Paragraph,
            children: [{
                type    : type,
                children: ["bar"]
            }],
        }]
    )

    test_single_write(`Escape ${smd.token_to_string(type)} Begin`,
        e + "foo",
        [{
            type    : smd.Token.Paragraph,
            children: [c + "foo"]
        }]
    )

    test_single_write(`Escape ${smd.token_to_string(type)} End`,
        c + "foo" + e,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : type,
                attrs   : {[smd.Attr.Unclosed]: c},
                children: ["foo" + c]
            }]
        }]
    )
}

test_single_write("Escape Backtick",
    "\\`" + "foo",
    [{
        type    : smd.Token.Paragraph,
        children: ["`" + "foo"]
    }]
)

test_single_write("Escape Backslash",
    "\\\\" + "foo",
    [{
        type    : smd.Token.Paragraph,
        children: ["\\" + "foo"]
    }]
)

test_single_write("Escape normal char",
    "\\a",
    [{
        type    : smd.Token.Paragraph,
        children: ["\\a"]
    }]
)

for (const url of [
    "http://example.com/page",
    "https://example.com/page",
]) {
    test_single_write("Raw URL " + url,
        url,
        [{
            type    : smd.Token.Paragraph,
            children: [{
                type    : smd.Token.Raw_URL,
                attrs   : {[smd.Attr.Href]: url},
                children: [url],
            }]
        }]
    )

    test_single_write("Raw URL in text " + url,
        "foo "+url+" bar",
        [{    type    : smd.Token.Paragraph,
            children: [
                "foo ",
                {    type    : smd.Token.Raw_URL,
                    attrs   : {[smd.Attr.Href]: url},
                    children: [url],
                },
                " bar",
            ]
        }]
    )

    test_single_write("Doesn't match urls in text",
        "foo"+url,
        [{
            type    : smd.Token.Paragraph,
            children: ["foo"+url]
        }],
    )
}

test_single_write("Doesn't match not_urls as urls",
    "http:/wrong.com",
    [{
        type    : smd.Token.Paragraph,
        children: ["http:/wrong.com"]
    }]
)

test_single_write("Link",
    "[title](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: ["title"],
        }]
    }]
)

// Upstream PR #29's case: an underscore inside a word is not emphasis.
test_single_write("Link with Underline",
    "[title_with_underline](url)",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Link,
            attrs: { [smd.Attr.Href]: "url" },
            children: ["title_with_underline"],
        }]
    }]
)

test_single_write("Underscores inside a word",
    "snake_case_name",
    [{
        type    : smd.Token.Paragraph,
        children: ["snake_case_name"],
    }]
)

test_single_write("Underscores inside words of a sentence",
    "call my_function_name with a_b",
    [{
        type    : smd.Token.Paragraph,
        children: ["call my_function_name with a_b"],
    }]
)

// A stream splits words and links anywhere: every two-chunk split gives the same tree.
test_chunked_write("Underscores inside words of a sentence",
    "call my_function_name with a_b",
    [{
        type    : smd.Token.Paragraph,
        children: ["call my_function_name with a_b"],
    }]
)

/**
 * Brackets in a link's text: a link of their own while it is not known which one is the link.
 * @param {...*} children */
function bracket(...children) {
    return {type: smd.Token.Link, attrs: {[smd.Attr.Unclosed]: "["}, children}
}

test_chunked_write("Link with brackets in text and underscores",
    "see [[1] read_me.md](url) _now_",
    [{
        type    : smd.Token.Paragraph,
        children: ["see ", {
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: [bracket("1]"), " read_me.md"],
        }, " ", {
            type    : smd.Token.Italic_Und,
            children: ["now"],
        }]
    }]
)

test_single_write("Link with Strong in text",
    "[**bold** text](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: [{
                type    : smd.Token.Strong_Ast,
                children: ["bold"],
            }, " text"],
        }]
    }]
)

test_single_write("Link with code",
    "[`title`](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: [{
                type    : smd.Token.Code_Inline,
                children: ["title"],
            }],
        }]
    }]
)

test_single_write("Link new paragraph",
    "foo\n\n"+
    "[title](url)",
    [{
        type    : smd.Token.Paragraph,
        children: ["foo"]
    },{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: ["title"],
        }]
    }]
)

test_single_write("Image",
    "![title](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Image,
            attrs   : {[smd.Attr.Src]: "url"},
            children: ["title"],
        }]
    }]
)

test_single_write("Image with code",
    "![`title`](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Image,
            attrs   : {[smd.Attr.Src]: "url"},
            children: ["`title`"],
        }]
    }]
)

test_single_write("Link with Image",
    "[![title](src)](href)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "href"},
            children: [{
                type    : smd.Token.Image,
                attrs   : {[smd.Attr.Src]: "src"},
                children: ["title"],
            }],
        }]
    }]
)

test_single_write("Escaped link Begin",
    "\\[foo](url)",
    [{
        type    : smd.Token.Paragraph,
        children: ["[foo](url)"]
    }]
)

test_single_write("Escaped link End",
    "[foo\\](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Unclosed]: "["},
            children: ["foo](url)"],
        }]
    }]
)

test_single_write("Un-Escaped link Both",
    "\\\\[foo\\\\](url)",
    [{
        type    : smd.Token.Paragraph,
        children: ["\\", {
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: ["foo\\"],
        }]
    }]
)

test_single_write("Link with brackets in text",
    "[a [b] c](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: ["a ", bracket("b]"), " c"],
        }]
    }]
)

test_single_write("Link with a bracketed number as text",
    "[[1]](url)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: [bracket("1]")],
        }]
    }]
)

test_single_write("Link with nested brackets in text",
    "see [a [b [c]] d](url) now",
    [{
        type    : smd.Token.Paragraph,
        children: ["see ", {
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "url"},
            children: ["a ", bracket("b ", bracket("c]"), "]"), " d"],
        }, " now"]
    }]
)

test_single_write("Link after a link with brackets",
    "[[1]](a) and [b](c)",
    [{
        type    : smd.Token.Paragraph,
        children: [{
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "a"},
            children: [bracket("1]")],
        }, " and ", {
            type    : smd.Token.Link,
            attrs   : {[smd.Attr.Href]: "c"},
            children: ["b"],
        }]
    }]
)

test_single_write("Blockquote",
    "> foo",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Paragraph,
            children: ["foo"],
        }]
    }]
)

test_single_write("Blockquote no-space",
    ">foo",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Paragraph,
            children: ["foo"],
        }]
    }]
)

test_single_write("Blockquote Escape",
    "\\> foo",
    [{
        type    : smd.Token.Paragraph,
        children: ["> foo"],
    }]
)

test_single_write("Blockquote line break",
    "> foo\nbar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Paragraph,
            children: ["foo", BR, "bar"],
        }]
    }]
)

test_single_write("Blockquote continued",
    "> foo\n> bar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Paragraph,
            children: ["foo", BR, "bar"],
        }]
    }]
)

test_single_write("Blockquote end",
    "> foo\n\nbar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Paragraph,
            children: ["foo"],
        }]
    }, {
        type    : smd.Token.Paragraph,
        children: ["bar"],
    }]
)

test_single_write("Blockquote heading",
    "> # foo",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Heading_1,
            children: ["foo"],
        }]
    }]
)

test_single_write("Blockquote codeblock",
    "> ```\nfoo\n```",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Code_Fence,
            children: ["foo"],
        }]
    }]
)

test_single_write("Blockquote blockquote",
    "> > foo",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["foo"],
            }]
        }]
    }]
)

test_single_write("Blockquote up blockquote",
    "> foo\n"+
    "> > bar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Paragraph,
            children: ["foo"],
        }, {
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["bar"],
            }]
        }]
    }]
)

test_single_write("Blockquote blockquote down",
    "> > foo\n"+
    "> \n"+
    "> bar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["foo"],
            }]
        }, {
            type    : smd.Token.Paragraph,
            children: ["bar"],
        }]
    }]
)

test_single_write("Blockquote blockquote continued",
    "> > foo\n"+
    "> >\n"+
    "> > bar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["foo"],
            }, {
                type    : smd.Token.Paragraph,
                children: ["bar"],
            }]
        }]
    }]
)

test_single_write("Blockquote up down",
    "> > foo\n"+
    ">\n"+
    "> > bar",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["foo"],
            }]
        }, {
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["bar"],
            }]
        }]
    }]
)

test_single_write("Blockquote with code and line break",
    "> > `a\n"+
    "b`\n"+
    ">\n"+
    "> > c",
    [{
        type    : smd.Token.Blockquote,
        children: [{
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: [{
                    type    : smd.Token.Code_Inline,
                    children: ["a b"],
                }]
            }]
        }, {
            type    : smd.Token.Blockquote,
            children: [{
                type    : smd.Token.Paragraph,
                children: ["c"],
            }],
        }]
    }]
)

test_single_write("Ordered list",
    "1. hello\n"+
    "2. world\n"+
    "3. wave",
    [{
        type    : smd.Token.List_Ordered,
        children: [{
            type    : smd.Token.List_Item,
            children: ["hello"],
        }, {
            type    : smd.Token.List_Item,
            children: ["world"],
        }, {
            type    : smd.Token.List_Item,
            children: ["wave"],
        }],
    }]
)

for (const [c, token] of /** @type {const} */([
    ["*",    smd.Token.List_Unordered],
    ["-",    smd.Token.List_Unordered],
    ["+",    smd.Token.List_Unordered],
    ["1.",   smd.Token.List_Ordered],
    ["420.", smd.Token.List_Ordered],
])) {
    let list_name = token === smd.Token.List_Unordered
        ? "List Unordered"
        : "List Ordered"
    let suffix = "; prefix: "+c

    let attrs = c === "420."
        ? {[smd.Attr.Start]: "420"}
        : undefined

    let indent       = " ".repeat(c.length + 1)
    let indent_small = " ".repeat(c.length)

    test_single_write(list_name + suffix,
        c+" foo",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["foo"]
            }]
        }]
    )

    test_single_write(list_name + " with italic" + suffix,
        c+" *foo*",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Italic_Ast,
                    children: ["foo"]
                }]
            }]
        }]
    )

    test_single_write(list_name + " two items" + suffix,
        c+" a\n"+
        c+" b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a"]
            }, {
                type    : smd.Token.List_Item,
                children: ["b"]
            }]
        }]
    )

    test_single_write(list_name + " with line break" + suffix,
        c+" a\nb",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a", BR, "b"]
            }]
        }]
    )

    test_single_write(list_name + " with two newlines" + suffix,
        c+" a\n\n"+c+" b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a"]
            }, {
                type    : smd.Token.List_Item,
                children: ["b"]
            }]
        }]
    )

    test_single_write(list_name + " with three newlines" + suffix,
        c+" a\n\n\n"+c+" b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a"]
            }, {
                type    : smd.Token.List_Item,
                children: ["b"]
            }]
        }]
    )

    test_single_write(list_name + " end" + suffix,
        c+" a\n"+
        "\n"+
        "b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a"]
            }]
        }, {
            type    : smd.Token.Paragraph,
            children: ["b"]
        }]
    )

    test_single_write(list_name + " after line break" + suffix,
        "a\n"+
        c+" b",
        c === "420." ? [{ // only 1 comes in the middle of a paragraph
            type    : smd.Token.Paragraph,
            children: ["a", BR, "420. b"]
        }] : [{
            type    : smd.Token.Paragraph,
            children: ["a"]
        }, {
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["b"]
            }]
        }]
    )

    test_single_write(list_name + " with unchecked task" + suffix,
        c+" [ ] foo",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Checkbox,
                    children: [],
                }, " foo"]
            }]
        }]
    )

    test_single_write(list_name + " with checked task" + suffix,
        c+" [x] foo",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Checkbox,
                    attrs   : {[smd.Attr.Checked]: ""},
                    children: [],
                }, " foo"]
            }]
        }]
    )

    test_single_write(list_name + " with two tasks" + suffix,
        c+" [ ] foo\n"+
        c+" [x] bar\n",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Checkbox,
                    children: [],
                }, " foo"]
            }, {
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Checkbox,
                    attrs   : {[smd.Attr.Checked]: ""},
                    children: [],
                }, " bar"]
            }]
        }]
    )

    test_single_write(list_name + " with link" + suffix,
        c+" [x](url)",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: [{
                    type    : smd.Token.Link,
                    attrs   : {[smd.Attr.Href]: "url"},
                    children: ["x"],
                }]
            }]
        }]
    )

    test_single_write(list_name + " nested list" + suffix,
        c+" a\n"+
        indent+c+" b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a", {
                    type    : token,
                    attrs   : attrs,
                    children: [{
                        type    : smd.Token.List_Item,
                        children: ["b"]
                    }]
                }]
            }]
        }]
    )

    test_single_write(list_name + " failed nested list" + suffix,
        c+" a\n"+
        indent_small+c+" b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a"]
            }, {
                type    : smd.Token.List_Item,
                children: ["b"]
            }]
        }]
    )

    test_single_write(list_name + " nested ul multiple items" + suffix,
        c+" a\n"+
        indent+"* b\n"+
        indent+"* c\n",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a", {
                    type    : smd.Token.List_Unordered,
                    children: [{
                        type    : smd.Token.List_Item,
                        children: ["b"]
                    }, {
                        type    : smd.Token.List_Item,
                        children: ["c"]
                    }]
                }]
            }]
        }]
    )

    test_single_write(list_name + " nested and un-nested" + suffix,
        c+" a\n"+
        indent+"* b\n"+
        c+" c\n",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a", {
                    type    : smd.Token.List_Unordered,
                    children: [{
                        type    : smd.Token.List_Item,
                        children: ["b"]
                    }]
                }]
            }, {
                type    : smd.Token.List_Item,
                children: ["c"]
            }]
        }]
    )

    test_single_write("Blockquote in " + list_name + suffix,
        c+" "+"a"+"\n"+
        indent+"> b",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a", {
                    type    : smd.Token.Blockquote,
                    children: [{
                        type    : smd.Token.Paragraph,
                        children: ["b"],
                    }],
                }],
            }],
        }],
    )

    test_single_write("Table in " + list_name + suffix,
        c+" "+"a"+"\n"+
        indent+"| b | c |"+"\n"+
        indent+"| - | - |"+"\n"+
        indent+"| d | e |",
        [{
            type    : token,
            attrs   : attrs,
            children: [{
                type    : smd.Token.List_Item,
                children: ["a", {
                    type    : smd.Token.Table,
                    children: [{
                        type:     smd.Token.Table_Row,
                        children: [
                            {type: smd.Token.Table_Cell, children: [" b "]},
                            {type: smd.Token.Table_Cell, children: [" c "]},
                        ]
                    }, {
                        type:     smd.Token.Table_Row,
                        children: [
                            {type: smd.Token.Table_Cell, children: [" d "]},
                            {type: smd.Token.Table_Cell, children: [" e "]},
                        ]
                    }],
                }],
            }],
        }],
    )

    for (let l = 3; l <= 5; l += 1) {
        let fence = '`'.repeat(l)

        test_single_write("Code_Fence:"+l+" in " + list_name + suffix,
            c+" "+"a"+"\n"+
            indent+fence+"\n"+
            indent+"b"+"\n"+
            indent+"c"+"\n"+
            indent+fence+"\n"+
            "d",
            [{
                type    : token,
                attrs   : attrs,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["a", {
                        type    : smd.Token.Code_Fence,
                        children: ["b\nc"],
                    }],
                }],
            }, {
                type    : smd.Token.Paragraph,
                children: ["d"],
            }],
        )

        test_single_write("Code_Fence:"+l+" after " + list_name + suffix,
            c+" "+"a"+"\n"+
            fence+"\n"+
            "b"+"\n"+
            fence,
            [{
                type    : token,
                attrs   : attrs,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["a"],
                }],
            }, {
                type    : smd.Token.Code_Fence,
                children: ["b"],
            }],
        )
    }

    for (let add_newline of /** @type {const} */([0, 1, 2])) {
        /** @type {string} */ let newline = ""
        /** @type {string} */ let newline_title = ""
        switch (add_newline) {
        case 1:
            newline = "\n"
            newline_title = "; newline"
            break
        case 2:
            newline = indent+"\n"
            newline_title = "; indent newline"
            break
        }

        test_single_write(list_name+" after heading"+newline_title+suffix,
            "# a\n"+
            newline+
            c+" b",
            [{
                type    : smd.Token.Heading_1,
                children: ["a"],
            }, {
                type    : token,
                attrs   : attrs,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["b"]
                }]
            }]
        )

        test_single_write(list_name+" nested after heading"+newline_title+suffix,
            "# a\n"+
            newline+
            c+" b"+"\n"+
            indent+"* c",
            [{
                type    : smd.Token.Heading_1,
                children: ["a"],
            }, {
                type    : token,
                attrs   : attrs,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["b", {
                        type    : smd.Token.List_Unordered,
                        children: [{
                            type    : smd.Token.List_Item,
                            children: ["c"]
                        }]
                    }]
                }]
            }]
        )

        test_single_write(list_name+" before heading"+newline_title+suffix,
            c+" a\n"+
            newline+
            "# b",
            [{
                type    : token,
                attrs   : attrs,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["a"]
                }]
            }, {
                type    : smd.Token.Heading_1,
                children: ["b"],
            }]
        )

        test_single_write(list_name+" nested before heading"+newline_title+suffix,
            c+" a\n"+
            indent+"- b"+"\n"+
            newline+
            "## c",
            [{
                type    : token,
                attrs   : attrs,
                children: [{
                    type    : smd.Token.List_Item,
                    children: ["a", {
                        type    : smd.Token.List_Unordered,
                        children: [{
                            type    : smd.Token.List_Item,
                            children: ["b"]
                        }]
                    }]
                }]
            }, {
                type    : smd.Token.Heading_2,
                children: ["c"],
            }]
        )
    }

    // test_single_write(list_name+" single line nesting"+suffix,
    //     c+" * a",
    //     [{
    //         type    : token,
    //         attrs   : attrs,
    //         children: [{
    //             type    : smd.Token.List_Item,
    //             children: [{
    //                 type    : smd.Token.List_Unordered,
    //                 children: [{
    //                     type    : smd.Token.List_Item,
    //                     children: ["a"]
    //                 }]
    //             }]
    //         }]
    //     }]
    // )

    // test_single_write(list_name + " single line nesting continued" + suffix,
    //     c+" * a\n"+
    //     indent+"* b",
    //     [{
    //         type    : token,
    //         attrs   : attrs,
    //         children: [{
    //             type    : smd.Token.List_Item,
    //             children: [{
    //                 type    : smd.Token.List_Unordered,
    //                 children: [{
    //                     type    : smd.Token.List_Item,
    //                     children: ["a"]
    //                 }, {
    //                     type    : smd.Token.List_Item,
    //                     children: ["b"]
    //                 }]
    //             }]
    //         }]
    //     }]
    // )
}

test_single_write("Failed nesting of ul in ol",
    "1. a\n"+
    "  * b",
    [{
        type    : smd.Token.List_Ordered,
        children: [{
            type    : smd.Token.List_Item,
            children: ["a"]
        }]
    }, {
        type    : smd.Token.List_Unordered,
        children: [{
            type    : smd.Token.List_Item,
            children: ["b"]
        }]
    }]
)

// test_single_write("Heading in a list item",
//     "- # foo",
//     [{
//         type    : smd.Token.List_Unordered,
//         children: [{
//             type    : smd.Token.List_Item,
//             children: [{
//                 type    : smd.Token.Heading_1,
//                 children: ["foo"]
//             }]
//         }]
//     }]
// )

test_single_write("Simple Table",
`| Foo | Bar |
| -- | -- |
| A\\|a | Bb |
| aA| bB |`,
[{
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" Foo "]},
            {type: smd.Token.Table_Cell, children: [" Bar "]},
        ]
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" A|a "]},
            {type: smd.Token.Table_Cell, children: [" Bb "]},
        ]
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" aA"]},
            {type: smd.Token.Table_Cell, children: [" bB "]},
        ]
    }]
}])

test_single_write("Table after heading",
`# Heading
| Foo | Bar |
| -- | -- |
| a | b |`,
[{
    type    : smd.Token.Heading_1,
    children: ["Heading"],
}, {
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" Foo "]},
            {type: smd.Token.Table_Cell, children: [" Bar "]},
        ],
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" a "]},
            {type: smd.Token.Table_Cell, children: [" b "]},
        ],
    }],
}])

test_single_write("Table after paragraph",
`paragraph
| Foo | Bar |
| -- | -- |
| a | b |`,
[{
    type    : smd.Token.Paragraph,
    children: ["paragraph"],
}, {
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" Foo "]},
            {type: smd.Token.Table_Cell, children: [" Bar "]},
        ],
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" a "]},
            {type: smd.Token.Table_Cell, children: [" b "]},
        ],
    }],
}])

test_single_write("Table Empty Cells",
`||
|-|
||`,
[{
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: []},
        ]
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: []},
        ]
    }]
}])

test_single_write("Table Escaped Pipe",
`\\| a | b | c |`,
[{
    type    : smd.Token.Paragraph,
    children: ["\| a | b | c |"],
}])

test_single_write("Paragraph after table",
`| A | B |
| -- | -- |
| a | b |

Hello`,
[{
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" A "]},
            {type: smd.Token.Table_Cell, children: [" B "]},
        ]
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" a "]},
            {type: smd.Token.Table_Cell, children: [" b "]},
        ]
    }]
}, {
    type:     smd.Token.Paragraph,
    children: ["Hello"],
}])

test_single_write("Table after table",
`| A | B |
| - | - |
| a | b |

| C | D |
| - | - |
| c | d |`,
[{
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" A "]},
            {type: smd.Token.Table_Cell, children: [" B "]},
        ]
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" a "]},
            {type: smd.Token.Table_Cell, children: [" b "]},
        ]
    }]
}, {
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" C "]},
            {type: smd.Token.Table_Cell, children: [" D "]},
        ]
    }, {
        type:     smd.Token.Table_Row,
        children: [
            {type: smd.Token.Table_Cell, children: [" c "]},
            {type: smd.Token.Table_Cell, children: [" d "]},
        ]
    }]
}])

test_single_write("Table with nested elements",
`| *Aa* | B<br>b |
| -- | -- |
| \`aA\` | bB |`,
[{
    type    : smd.Token.Table,
    children: [{
        type:     smd.Token.Table_Row,
        children: [{
            type:     smd.Token.Table_Cell,
            children: [
                " ",
                {type: smd.Token.Italic_Ast, children: ["Aa"]},
                " ",
            ]
        }, {
            type:     smd.Token.Table_Cell,
            children: [" B", BR, "b "],
        }],
    }, {
        type:     smd.Token.Table_Row,
        children: [{
            type: smd.Token.Table_Cell,
            children: [
                " ",
                {type: smd.Token.Code_Inline, children: ["aA"]},
                " ",
            ]
        }, {
            type: smd.Token.Table_Cell,
            children: [" bB "],
        }],
    }],
}])

// TODO: multiline cells
// test_single_write("Table with multiline cells",
//     "| h1 | h2 |"+"\n"+
//     "| -- | -- |"+"\n"+
//     "| a  | b  |"+"\n"+
//     "|    | B  |"+"\n",
//     [{
//         type    : smd.Token.Table,
//         children: [{
//             type:     smd.Token.Table_Row,
//             children: [
//                 {type: smd.Token.Table_Cell, children: [" h1 "]},
//                 {type: smd.Token.Table_Cell, children: [" h2 "]},
//             ],
//         }, {
//             type:     smd.Token.Table_Row,
//             children: [
//                 {type: smd.Token.Table_Cell, children: [" a "]},
//                 {type: smd.Token.Table_Cell, children: [" b ", BR, "B "]},
//             ],
//         }],
//     }],
// )

test_single_write("Inline Equation ()",
    "\\(equation\\)",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Equation_Inline,
            children: ["equation"],
        }]
    }]
)

test_single_write("Inline Equation () no escape",
    "(equation)",
    [{
        type: smd.Token.Paragraph,
        children: ["(equation)"],
    }]
)

test_single_write("Inline Equation $ prevented by spaces",
    "$ equation $",
    [{
        type    : smd.Token.Paragraph,
        children: ["$ equation $"]
    }]
)

test_single_write("Inline Equation () with spaces",
    "\\( equation \\)",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Equation_Inline,
            children: [" equation "],
        }]
    }]
)

test_single_write("Inline Equation $",
    "$equation$",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Equation_Inline,
            children: ["equation"],
        }]
    }]
)

test_single_write("Inline Equation $ number",
    "$123$",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Equation_Inline,
            children: ["123"],
        }]
    }]
)

test_single_write("Block Equation $$",
    "$$\nequation\n$$",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Equation_Block,
            children: ["equation\n"]
        }]
    }]
)

// TODO: escape $$
// test_single_write("Block Equation $$ escape 1",
//     "\\$$\nequation\n$$",
//     [{
//         type: smd.Token.Paragraph,
//         children: ["$", {
//             type: smd.Token.Equation_Inline,
//             children: ["equation\n"]
//         }, "$"]
//     }]
// )

test_single_write("Block Equation []",
    "\\[\nequation\n\\]",
    [{
        type: smd.Token.Paragraph,
        children: [{
            type: smd.Token.Equation_Block,
            children: ["equation\n"],
        }]
    }]
)

test_single_write("Equation_Block [] in Code_Inline",
    "a`\\[b\\]`c",
    [{
        type: smd.Token.Paragraph,
        children: ["a", {
            type: smd.Token.Code_Inline,
            children: ["\\[b\\]"],
        }, "c"],
    }],
)

test_single_write("Equation in text",
    "some text $equation$ more text",
    [{
        type: smd.Token.Paragraph,
        children: [
            "some text ",
            {
                type: smd.Token.Equation_Inline,
                children: ["equation"],
            },
            " more text"
        ]
    }]
)

test_single_write("Equation in text ()",
    "some text \\(equation\\) more text",
    [{
        type: smd.Token.Paragraph,
        children: [
            "some text ",
            {
                type: smd.Token.Equation_Inline,
                children: ["equation"],
            },
            " more text"
        ]
    }]
)

// No closer: the formula was held back, and is given back as text at the end.
test_single_write("Equation in text $ no closing",
    "some text $equation more text",
    [{
        type: smd.Token.Paragraph,
        children: ["some text $equation more text"]
    }]
)

test_single_write("Dollar sign followed by digit is not equation",
    "$123 is not an equation",
    [{
        type: smd.Token.Paragraph,
        children: ["$123 is not an equation"]
    }]
)

test_single_write("Dollar sign followed by comma is not equation",
    "$,000 is not an equation",
    [{
        type: smd.Token.Paragraph,
        children: ["$,000 is not an equation"]
    }]
)

test_single_write("Dollar sign followed by period is not equation",
    "$.99 is not an equation",
    [{
        type: smd.Token.Paragraph,
        children: ["$.99 is not an equation"]
    }]
)

test_single_write("Multiple currency values in text",
    "The items cost $10, $20, and $30 respectively.",
    [{
        type: smd.Token.Paragraph,
        children: ["The items cost $10, $20, and $30 respectively."]
    }]
)

test_single_write("Mixed currency and equation usage",
    "Price: $50 where $x^2$ is the formula",
    [{
        type: smd.Token.Paragraph,
        children: [
            "Price: $50 where ",
            {
                type: smd.Token.Equation_Inline,
                children: ["x^2"]
            },
            " is the formula"
        ]
    }]
)

test_single_write("Currency at end of line",
    "Total cost: $99\nNext line",
    [{
        type: smd.Token.Paragraph,
        children: ["Total cost: $99", BR, "Next line"]
    }]
)

test_single_write("Dollar sign followed by various delimiters",
    "$: a, $; b, $) c, $? d, $] e",
    [{
        type: smd.Token.Paragraph,
        children: ["$: a, $; b, $) c, $? d, $] e"]
    }]
)

test_single_write("Valid equation after text without space",
    "Value$x=y$formula",
    [{
        type: smd.Token.Paragraph,
        children: [
            "Value",
            {
                type: smd.Token.Equation_Inline,
                children: ["x=y"]
            },
            "formula"
        ]
    }]
)

test_single_write("Escaped dollar sign",
    "\\$foo$",
    [{
        type: smd.Token.Paragraph,
        children: ["$foo$"]
    }]
)

/*
 Maths, by Pandoc's rules. A renderer cannot take a token back, so a formula is held
 back — nothing of it is written — until its closer is confirmed: an Equation token,
 once added, is maths, and its end_token says the formula is closed.
 Every case is checked whole, char by char, and on every two-chunk split.
*/

/** @typedef {import("./smd_test_setup.js").Children} Children */
/** @typedef {import("./smd_test_setup.js").Test_Renderer_Node} Test_Renderer_Node */

/** @type {(...children: Children) => Test_Renderer_Node} */
const math_p      = (...children) => ({type: smd.Token.Paragraph, children})
/** @type {(tex: string) => Test_Renderer_Node} */
const math_inline = (tex) => ({type: smd.Token.Equation_Inline, children: [tex]})
/** @type {(tex: string) => Test_Renderer_Node} */
const math_block  = (tex) => ({type: smd.Token.Equation_Block, children: [tex]})
/** A display block written, then ended without its closer: set_attr(Unclosed, opener)
 *  @type {(tex: string, open: string) => Test_Renderer_Node} */
const math_unclosed = (tex, open) => ({type: smd.Token.Equation_Block, attrs: {[smd.Attr.Unclosed]: open}, children: [tex]})
/** @type {(text: string) => Test_Renderer_Node} */
const math_code   = (text) => ({type: smd.Token.Code_Inline, children: [text]})

/**
 * @param   {string             } title
 * @param   {string             } markdown
 * @param   {Children           } expected
 * @param   {smd.Parser_Options=} options
 * @returns {void               } */
function test_math(title, markdown, expected, options) {
    test_single_write(title, markdown, expected, options)
    test_chunked_write(title, markdown, expected, options)
}

/* Display maths on one line ends at its closer */
test_math("Math: $$…$$ on one line",
    "$$x^2$$\n",
    [math_p(math_block("x^2"))])
test_math("Math: $$…$$ on one line swallows nothing after it",
    "$$x^2$$\n\nafter",
    [math_p(math_block("x^2")), math_p("after")])
test_math("Math: $$…$$ on one line, text on the next",
    "$$a$$\nb",
    [math_p(math_block("a"), BR, "b")])
test_math("Math: \\[…\\] on one line",
    "\\[x\\]\n\nafter",
    [math_p(math_block("x")), math_p("after")])
test_math("Math: $$…$$ inside a paragraph is display maths",
    "text $$x$$ text",
    [math_p("text ", math_block("x"), " text")])
test_math("Math: \\[…\\] inside a paragraph is display maths",
    "text \\[x\\] text",
    [math_p("text ", math_block("x"), " text")])
test_math("Math: $$…$$ on one line keeps its TeX",
    "$$\\frac{a}{b} \\\\ c_1 * d*e \\{f\\}$$",
    [math_p(math_block("\\frac{a}{b} \\\\ c_1 * d*e \\{f\\}"))])
test_math("Math: $$ without a closer is text",
    "costs $$ and more",
    [math_p("costs $$ and more")])
test_math("Math: \\[ without a closer is an escaped bracket",
    "\\[x\n\ny",
    [math_p("[x"), math_p("y")])

/* Display maths over lines, written from its opener: either closer closes it, as in 0.3.0,
   and a whitespace-only line ends it, as a blank line ends display maths in Pandoc */
test_math("Math: $$ block over lines",
    "$$\nequation\n$$\n\nafter",
    [math_p(math_block("equation\n")), math_p("after")])
test_math("Math: \\[ block over lines",
    "\\[\nequation\n\\]\n\nafter",
    [math_p(math_block("equation\n")), math_p("after")])
test_math("Math: a $$ block also closes on \\]",
    "$$\na\\]b\n$$",
    [math_p(math_block("a"), "b", BR, "$$")])
test_math("Math: a \\[ block also closes on $$",
    "\\[\na$$b\n\\]",
    [math_p(math_block("a"), "b", BR, "]")])
test_math("Math: a \\[ block closed by $$, then Markdown",
    "\\[\nx^2\n$$\n\nNext paragraph with *emphasis*.\n\n- item",
    [math_p(math_block("x^2\n")), math_p("Next paragraph with ", {
        type    : smd.Token.Italic_Ast,
        children: ["emphasis"],
    }, "."), {
        type    : smd.Token.List_Unordered,
        children: [{type: smd.Token.List_Item, children: ["item"]}],
    }])
test_math("Math: a $$ block closed by \\], then Markdown",
    "$$\nx^2\n\\]\n\nNext paragraph.",
    [math_p(math_block("x^2\n")), math_p("Next paragraph.")])
test_math("Math: a blank line ends an unclosed block",
    "$$\nE = mc^2\n\nThe answer continues.\n\n- item",
    [math_p(math_unclosed("E = mc^2\n", "$$")), math_p("The answer continues."), {
        type    : smd.Token.List_Unordered,
        children: [{type: smd.Token.List_Item, children: ["item"]}],
    }])
test_math("Math: a whitespace-only line ends an unclosed block",
    "\\[\nx\n \nafter",
    [math_p(math_unclosed("x\n ", "\\[")), math_p("after")])
test_math("Math: $ inside a $$ block is TeX",
    "$$\na $x$ b\n$$",
    [math_p(math_block("a $x$ b\n"))])

/* The block is added at the first character of TeX on the line after the opener. A blank
   line or the end comes first: the opener was text (Pandoc writes no maths there) */
test_math("Math: a blank line after $$: the opener was text",
    "$$\n\nx\n$$",
    [math_p("$$"), math_p("x", BR, "$$")])
test_math("Math: a blank line after \\[: the opener was text",
    "\\[\n\nx\n\\]",
    [math_p("["), math_p("x", BR, "]")])
test_math("Math: a whitespace-only line after $$: the opener was text",
    "$$\n \nx\n$$",
    [math_p("$$"), math_p("x", BR, "$$")])
test_math("Math: a blank line after $$ ending a line of text",
    "costs $$\n\nmore",
    [math_p("costs $$"), math_p("more")])
test_math("Math: $$ and a newline at the end",
    "$$\n",
    [math_p("$$")])
test_math("Math: \\[, a newline and spaces at the end",
    "\\[\n  ",
    [math_p("[")])
test_math("Math: $$ and a line of TeX at the end",
    "$$\n-",
    [math_p(math_block("-"))])
test_math("Math: blank lines around the TeX: no empty formula",
    "Solve:\n\n$$\n\n\\int_0^1 f(x)\\,dx\n\n$$\n\nDone.",
    [math_p("Solve:"), math_p("$$"), math_p("\\int_0^1 f(x),dx"), math_p("$$"), math_p("Done.")])
test_steps("Math: a $$ block is added at its first character of TeX", [
    ["$$\n",   [math_p()]],
    ["  ",     [math_p()]],
    ["x",      [math_p(math_block(" x"))]],
    ["^2\n",   [math_p(math_block(" x^2"))]],
    ["$$",     [math_p(math_block(" x^2\n"))]],
])

/* Inline maths with $: the opener before a non-space, the closer after a non-space
   and not before a digit */
test_math("Math: $x$",
    "$x$",
    [math_p(math_inline("x"))])
test_math("Math: two formulas",
    "$a+b$ and $c$",
    [math_p(math_inline("a+b"), " and ", math_inline("c"))])
test_math("Math: a formula then a period",
    "$\\frac{1}{2}$.",
    [math_p(math_inline("\\frac{1}{2}"), ".")])
test_math("Math: a formula starting with a digit",
    "$2^{10} = 1024$",
    [math_p(math_inline("2^{10} = 1024"))])
test_math("Math: prices are text",
    "$5 and $10",
    [math_p("$5 and $10")])
test_math("Math: a price then a period",
    "costs $5.",
    [math_p("costs $5.")])
test_math("Math: a space after the opener",
    "$ x$",
    [math_p("$ x$")])
test_math("Math: a space before the closer",
    "$x $",
    [math_p("$x $")])
// The second $ follows a space: not a closer, so the first gives up (Pandoc); the second
// opens a formula of its own that never closes. Everything is text.
test_math("Math: shell variables are text",
    "$HOME and $PATH are set",
    [math_p("$HOME and $PATH are set")])
test_math("Math: a closer followed by a digit",
    "$x$5",
    [math_p("$x$5")])
test_math("Math: a $ after a space gives the formula up, and may open the next",
    "$a $b$",
    [math_p("$a ", math_inline("b"))])
test_math("Math: \\$ is an escape, not a delimiter",
    "\\$x\\$ and \\$5",
    [math_p("$x$ and $5")])
test_math("Math: \\$ inside a formula is TeX, not a closer",
    "$a\\$b$",
    [math_p(math_inline("a\\$b"))])
test_math("Math: TeX arrives intact",
    "$a\\,b \\\\ c*d*e_1 \\{x\\}$",
    [math_p(math_inline("a\\,b \\\\ c*d*e_1 \\{x\\}"))])

/* A $ inside braces is TeX, not the closer: braces are counted, \{ and \} are not, and the
   count never goes below zero */
test_math("Math: a $ inside braces is TeX",
    "$\\text{in $x$ units}$",
    [math_p(math_inline("\\text{in $x$ units}"))])
test_math("Maths off: a $ inside braces",
    "$\\text{in $x$ units}$",
    [math_p("$\\text{in $x$ units}$")],
    {math: false})
test_math("Math: nested braces",
    "$\\frac{a}{\\text{b $c$}} = d$ e",
    [math_p(math_inline("\\frac{a}{\\text{b $c$}} = d"), " e")])
test_math("Math: an escaped brace is not counted",
    "$\\{a$ b$",
    [math_p(math_inline("\\{a"), " b$")])
test_math("Math: the brace count never goes below zero",
    "$}{x$y}$",
    [math_p(math_inline("}{x$y}"))])
test_math("Math: an unclosed brace keeps the formula open: no closer, text",
    "$\\text{a $5 and more",
    [math_p("$\\text{a $5 and more")])
test_math("Math: text given back is still markdown",
    "$5 and **bold** _em_",
    [math_p("$5 and ", {
        type    : smd.Token.Strong_Ast,
        children: ["bold"],
    }, " ", {
        type    : smd.Token.Italic_Und,
        children: ["em"],
    })])
test_math("Math: prices in list items",
    "- $5 each\n- $6 each",
    [{
        type    : smd.Token.List_Unordered,
        children: [{
            type    : smd.Token.List_Item,
            children: ["$5 each"],
        }, {
            type    : smd.Token.List_Item,
            children: ["$6 each"],
        }],
    }])
test_math("Math: a formula over one newline",
    "$a\nb$",
    [math_p(math_inline("a\nb"))])

/* \( closes only on \), $ only on $ */
test_math("Math: \\(…\\) keeps its TeX",
    "\\(a_1 * b_2 \\\\ \\{c\\}\\)",
    [math_p(math_inline("a_1 * b_2 \\\\ \\{c\\}"))])
test_math("Math: \\( is not closed by $",
    "\\(a$b\\)",
    [math_p(math_inline("a$b"))])
test_math("Math: $ is not closed by \\)",
    "$a\\)b$",
    [math_p(math_inline("a\\)b"))])
test_math("Math: \\( without a closer is an escaped parenthesis",
    "\\(a and more",
    [math_p("(a and more")])

/* Code is not maths */
test_math("Math: $ in inline code",
    "`$x$` and `$$`",
    [math_p(math_code("$x$"), " and ", math_code("$$"))])
test_math("Math: $$ in a code fence",
    "```\n$$\nx\n$$\n```",
    [{
        type    : smd.Token.Code_Fence,
        children: ["$$\nx\n$$"],
    }])
test_math("Math: inline code after a held $",
    "$5 for `a$b`",
    [math_p("$5 for ", math_code("a$b"))])

/* A blank line ends the paragraph, and a formula left open in it was text */
test_math("Math: a blank line ends a $ formula",
    "$a\n\nb$",
    [math_p("$a"), math_p("b$")])
test_math("Math: a blank line ends a \\( formula",
    "\\(a\n\nb\\)",
    [math_p("(a"), math_p("b)")])
test_math("Math: a blank line ends a $$ formula opened on a line",
    "$$a\n\nb",
    [math_p("$$a"), math_p("b")])
test_math("Math: a $ does not mute the next paragraph",
    "$HOME is set\n\nNext *para*",
    [math_p("$HOME is set"), math_p("Next ", {
        type    : smd.Token.Italic_Ast,
        children: ["para"],
    })])

/* While streaming */
test_steps("Math: a $ formula is written once its closer is confirmed", [
    ["a $x",  [math_p("a ")]],
    ["$",     [math_p("a ")]],                       // $x$5 would not be maths
    [" b\n",  [math_p("a ", math_inline("x"), " b")]],
])
test_steps("Math: a formula closed by the end of the input", [
    ["$x$",   [math_p()]],
    [null,    [math_p(math_inline("x"))]],
])
test_steps("Math: a closer followed by a digit gives the text back", [
    ["$x$",   [math_p()]],
    ["5",     [math_p("$x")]],
    [null,    [math_p("$x$5")]],
])
test_steps("Math: a $ after a space gives the text back at once", [
    ["$HOME and ", [math_p()]],
    ["$",          [math_p("$HOME and ")]],
])
test_steps("Math: a $ formula without a closer is text by the paragraph's end", [
    ["$5 and more", [math_p()]],
    ["\n",          [math_p()]],
    ["\n",          [math_p("$5 and more")]],
    ["next\n",      [math_p("$5 and more"), math_p("next")]],
])
test_steps("Math: a \\( formula is written on its closer", [
    ["\\(x",  [math_p()]],
    ["\\)",   [math_p(math_inline("x"))]],
])
test_steps("Math: a $$ formula on one line is written on its closer", [
    ["$$x^2$", [math_p()]],
    ["$",      [math_p(math_block("x^2"))]],
])

/*
 Maths off — parser(renderer, {math: false}): $ is text, \( and \[ are Markdown escapes,
 no Equation token is written and nothing is held back. On is the default.
*/
const MATH_OFF = {math: false}

test_math("Maths on, explicitly",
    "$x$",
    [math_p(math_inline("x"))],
    {math: true})
test_math("Maths off: $x$ is text",
    "$x$",
    [math_p("$x$")],
    MATH_OFF)
test_math("Maths off: $$x$$ is text",
    "$$x$$",
    [math_p("$$x$$")],
    MATH_OFF)
test_math("Maths off: \\(x\\) is escaped parentheses",
    "\\(x\\)",
    [math_p("(x)")],
    MATH_OFF)
test_math("Maths off: \\[x\\] is escaped brackets",
    "\\[x\\]",
    [math_p("[x]")],
    MATH_OFF)
test_math("Maths off: prices are text",
    "$5 and $10",
    [math_p("$5 and $10")],
    MATH_OFF)
test_math("Maths off: $$ over lines is text",
    "$$\nx\n$$",
    [math_p("$$", BR, "x", BR, "$$")],
    MATH_OFF)
test_math("Maths off: \\[ over lines is an escaped bracket",
    "\\[\nx\n\\]",
    [math_p("[", BR, "x", BR, "]")],
    MATH_OFF)
test_math("Maths off: what would be TeX is Markdown",
    "$a*b*c$",
    [math_p("$a", {
        type    : smd.Token.Italic_Ast,
        children: ["b"],
    }, "c$")],
    MATH_OFF)
test_math("Maths off: every delimiter in a sentence",
    "text $x$ and $$y$$ and \\(z\\) and \\[w\\] end",
    [math_p("text $x$ and $$y$$ and (z) and [w] end")],
    MATH_OFF)

test_steps("Maths off: the text after $5 is written at once", [
    ["costs $5 ",  [math_p("costs $5")]],
    ["and more\n", [math_p("costs $5 and more")]],
    [null,         [math_p("costs $5 and more")]],
], MATH_OFF)
test_steps("Maths on: the text after $5 waits for a closer", [
    ["costs $5 ",  [math_p("costs ")]],
    ["and more\n", [math_p("costs ")]],
    [null,         [math_p("costs $5 and more")]],
])
test_steps("Maths off: \\( is written at once", [
    ["\\(x",  [math_p("(x")]],
    ["\\)",   [math_p("(x)")]],
], MATH_OFF)

/*
 A held formula stays inside its block: Pandoc parses blocks first, so a formula never
 crosses a list item, a table row or cell, a heading's line, a rule or a quote. Only a
 paragraph's formula goes on to the next line, and not over a line that opens a block —
 a line read from its first character until that is known (see line_opens in smd.js).
*/
/** @type {(...items: (string | Children)[]) => Test_Renderer_Node} */
const math_list = (...items) => ({type: smd.Token.List_Unordered, children: items.map(
    item => ({type: smd.Token.List_Item, children: typeof item === "string" ? [item] : item}))})
/** @type {(...cells: string[]) => Test_Renderer_Node} */
const math_row  = (...cells) => ({type: smd.Token.Table_Row, children: cells.map(
    cell => ({type: smd.Token.Table_Cell, children: [cell]}))})
/** @type {(...rows: Test_Renderer_Node[]) => Test_Renderer_Node} */
const math_table = (...rows) => ({type: smd.Token.Table, children: rows})

test_math("Math: a formula does not cross list items",
    "- Price: $5\n- Area (m$^2$)",
    [math_list("Price: $5", ["Area (m", math_inline("^2"), ")"])])
test_math("Math: a formula does not cross table rows",
    "| Plan | Price |\n|---|---|\n| Basic | $5 |\n| Pro | 12 € |\n| Team | (y$) |",
    [math_table(
        math_row(" Plan ",  " Price "),
        math_row(" Basic ", " $5 "),
        math_row(" Pro ",   " 12 € "),
        math_row(" Team ",  " (y$) "))])
test_math("Math: a formula does not cross table cells",
    "| $a | b$ |",
    [math_table(math_row(" $a ", " b$ "))])
test_math("Math: a formula does not cross into a list item's next line",
    "- Price $5\n  and more (x$)",
    [math_list(["Price $5", BR, "and more (x$)"])])
test_math("Math: a formula does not cross a heading's line",
    "## Costs $5\nBody line (x$)",
    [{type: smd.Token.Heading_2, children: ["Costs $5"]}, math_p("Body line (x$)")])
test_math("Math: a formula does not cross a rule",
    "Price $5\n---\nnext x$ y",
    [math_p("Price $5"), {type: smd.Token.Rule, children: []}, math_p("next x$ y")])
test_math("Math: a formula does not cross a quote's paragraphs",
    "> costs $5.\n>\n> next x$ y",
    [{type: smd.Token.Blockquote, children: [math_p("costs $5."), math_p("next x$ y")]}])
test_math("Math: a list under a paragraph ends its formula",
    "Plans start at $5:\n- Storage\n- Support (x$)",
    [math_p("Plans start at $5:"), math_list("Storage", "Support (x$)")])
test_math("Math: a display formula goes on over lines that look like blocks",
    "$$\\begin{aligned}\na &= 1 \\\\\n2b &= 3\n\\end{aligned}$$",
    [math_p(math_block("\\begin{aligned}\na &= 1 \\\\\n2b &= 3\n\\end{aligned}"))])

/* An inline formula goes on over a line that only starts like a block: what opens one is
   - + * then a space, 1-6 # then a space, digits with . then a space, a rule, > or | —
   not 2) b, on which smd opens no list */
for (const [markdown, tex] of [
    ["$a\n2) b$",  "a\n2) b"],
    ["$x =\n2y$",  "x =\n2y"],
    ["$a +\n-b$",  "a +\n-b"],
    ["$a\n+b$",    "a\n+b"],
    ["$a\n#b$",    "a\n#b"],
    ["$a\n_b$",    "a\n_b"],
    ["$a\n*b$",    "a\n*b"],
    ["$a\n-\nb$",  "a\n-\nb"],
    ["$a\n--b$",   "a\n--b"],
    ["$a\n2.5b$",  "a\n2.5b"],
    ["$a\n####### b$", "a\n####### b"],
]) {
    test_math("Math: a formula goes on over a line that opens no block: " + JSON.stringify(markdown),
        markdown,
        [math_p(math_inline(tex))])
}
test_math("Math: a list item's line ends a formula",
    "$a\n- b$",
    [math_p("$a"), math_list("b$")])
test_math("Math: an ordered list item's line ends a formula",
    "$a\n1. b$",
    [math_p("$a"), {type: smd.Token.List_Ordered, children: [{type: smd.Token.List_Item, children: ["b$"]}]}])
test_math("Math: a heading's line ends a formula",
    "$a\n# b$",
    [math_p("$a"), {type: smd.Token.Heading_1, children: ["b$"]}])
test_math("Math: a quote's line ends a formula",
    "$a\n> b$",
    [math_p("$a"), {type: smd.Token.Blockquote, children: [math_p("b$")]}])
test_math("Math: a table row's line ends a formula",
    "$a\n|b$",
    [math_p("$a"), math_table(math_row("b$"))])
test_steps("Math: a line's start is held until it is known", [
    ["Costs $5\n", [math_p("Costs ")]],
    ["-",          [math_p("Costs ")]],
    [" Storage\n", [math_p("Costs $5"), math_list("Storage")]],
])

/* A display formula opened inside a paragraph, with text after its opener, stops at a list
   item (2) b included), a heading, a rule, a quote, a code fence, an HTML block and a `#`
   alone on its line: it is given back as text, as an unclosed one is. A | line is TeX: |x| */
test_math("Math: a list ends a display formula opened in a paragraph",
    "Since $$a = b\n- one\n- two\nand $$c$$ holds.",
    [math_p("Since $$a = b"), math_list("one", ["two", BR, "and ", math_block("c"), " holds."])])
test_math("Math: a list ends a \\[ formula opened in a paragraph",
    "The range \\[0, 1) is half-open:\n- 0 is in\n- 1 is out",
    [math_p("The range [0, 1) is half-open:"), math_list("0 is in", "1 is out")])
test_math("Math: an ordered list ends a display formula",
    "Since $$a\n1. b",
    [math_p("Since $$a"), {type: smd.Token.List_Ordered, children: [{type: smd.Token.List_Item, children: ["b"]}]}])
test_math("Math: a 2) list item ends a display formula",
    "Since $$a\n2) b$$",
    [math_p("Since $$a", BR, "2) b$$")])
test_math("Math: a heading ends a display formula",
    "We get \\[x = 1\n## Next section\nThe value \\] is set",
    [math_p("We get [x = 1"), {type: smd.Token.Heading_2, children: ["Next section"]},
        math_p("The value ] is set")])
test_math("Math: a # alone on its line ends a display formula",
    "Since $$a\n#\nb$$",
    [math_p("Since $$a", BR, "#", BR, "b$$")])
test_math("Math: a | line is TeX in a display formula",
    "Since $$a\n|x| = 1$$",
    [math_p("Since ", math_block("a\n|x| = 1"))])
test_math("Math: a rule ends a display formula",
    "Formula $$a\n---\nb$$ end",
    [math_p("Formula $$a"), {type: smd.Token.Rule, children: []}, math_p("b$$ end")])
test_math("Math: a spaced rule ends a display formula",
    "Formula $$a\n* * *\nb",
    [math_p("Formula $$a"), {type: smd.Token.Rule, children: []}, math_p("b")])
test_math("Math: a quote ends a display formula",
    "Since $$a\n> q",
    [math_p("Since $$a"), {type: smd.Token.Blockquote, children: [math_p("q")]}])
test_math("Math: a code fence ends a display formula",
    "Since $$a\n```\ncode\n```",
    [math_p("Since $$a"), {type: smd.Token.Code_Fence, children: ["code"]}])
test_math("Math: a ~~~ fence ends a display formula",
    "Since $$a\n~~~\ncode",
    [math_p("Since $$a"), {type: smd.Token.Code_Fence, children: ["code"]}])
// smd has no HTML block: the line is Markdown text, but the formula stops there
test_math("Math: an HTML block ends a display formula",
    "Since $$a\n<div>x</div>",
    [math_p("Since $$a", BR, "<div>x</div>")])
test_math("Math: a block tag alone on its line ends a display formula",
    "$$ x\n<div>\ny$$",
    [math_p("$$ x", BR, "<div>", BR, "y$$")])
test_math("Math: </, <! and <? end a display formula",
    "Since $$a\n</p>\n$$b\n<!-- c\n$$d\n<?e",
    [math_p("Since $$a", BR, "</p>", BR, "$$b", BR, "<!-- c", BR, "$$d", BR, "<?e")])
test_math("Math: a tag that cannot interrupt a paragraph is TeX",
    "Since $$a\n<x, y> = 0\n<pa\n<span>$$",
    [math_p("Since ", math_block("a\n<x, y> = 0\n<pa\n<span>"))])
test_math("Math: a display formula goes on over TeX lines that start like blocks",
    "Since $$a\n2b\n-x\n#1\n< y\n+z\n--\n~x$$",
    [math_p("Since ", math_block("a\n2b\n-x\n#1\n< y\n+z\n--\n~x"))])
test_steps("Math: a list after a display opener streams item by item", [
    ["Since $$a = b\n", [math_p("Since ")]],
    ["- one\n",         [math_p("Since $$a = b"), math_list("one")]],
    ["- two\n",         [math_p("Since $$a = b"), math_list("one", "two")]],
])

/* When $$ or \[ ends its line, its lines are TeX, a list item's and a | line's included; a
   fence, a heading, a quote, HTML or a rule still ends it, and what follows is Markdown */
test_math("Math: absolute values at a line's start are TeX",
    "$$\n|a+b| \\le |a|+|b|\n$$",
    [math_p(math_block("|a+b| \\le |a|+|b|\n"))])
test_math("Math: a $$ block goes on over list items",
    "$$\na\n- b\n2. c\n$$",
    [math_p(math_block("a\n- b\n2. c\n"))])
test_math("Math: a $$ followed by spaces only goes on over list items",
    "$$ \na\n- b\n$$",
    [math_p(math_block(" \na\n- b\n"))])
test_math("Math: a $$ block goes on over TeX lines that start like blocks",
    "$$\nx\n-y\n#1\n--\n~x\n``x\n< y\n$$",
    [math_p(math_block("x\n-y\n#1\n--\n~x\n``x\n< y\n"))])
test_math("Math: a heading ends a $$ block",
    "$$\nE = mc^2\n# Heading\n",
    [math_p(math_unclosed("E = mc^2\n", "$$")), {type: smd.Token.Heading_1, children: ["Heading"]}])
test_math("Math: a rule ends a $$ block",
    "$$\nx\n---\ny",
    [math_p(math_unclosed("x\n", "$$")), {type: smd.Token.Rule, children: []}, math_p("y")])
test_math("Math: a code fence ends a \\[ block",
    "\\[\nx\n```\ncode\n```",
    [math_p(math_unclosed("x\n", "\\[")), {type: smd.Token.Code_Fence, children: ["code"]}])
test_math("Math: an inner product is TeX in a $$ block",
    "$$\n<x, y> = 0\n$$",
    [math_p(math_block("<x, y> = 0\n"))])
test_math("Math: a block tag ends a $$ block",
    "$$\nx\n<DIV class=\"a\">\ny",
    [math_p(math_unclosed("x\n", "$$"), BR, "<DIV class=\"a\">", BR, "y")])
test_math("Math: a heading on the line after $$: the opener was text",
    "$$\n# h\n",
    [math_p("$$"), {type: smd.Token.Heading_1, children: ["h"]}])
test_math("Math: a quote on the line after $$: the opener was text",
    "$$\n> x\n$$",
    [math_p("$$"), {type: smd.Token.Blockquote, children: [math_p("x", BR, "$$")]}])

/* In a quote, the > starting a line is the quote's, not a block: the formula goes on */
/** @type {(...children: Children) => Test_Renderer_Node} */
const math_quote = (...children) => ({type: smd.Token.Blockquote, children})
test_math("Math: a $$ block in a quote",
    "> $$\n> x\n> $$",
    [math_quote(math_p(math_block(" x\n ")))])
test_math("Math: a $$ block in a quote, then a blank quote line",
    "> $$\n> x\n>\n> after",
    [math_quote(math_p(math_unclosed(" x\n", "$$")), math_p("after"))])
test_math("Math: a $$ block in a quote, with a lazy line",
    "> $$\nx\n> $$",
    [math_quote(math_p(math_block("x\n ")))])
test_math("Math: a $$ block in a quote ends at a heading",
    "> $$\n> x\n> # h",
    [math_quote(math_p(math_unclosed(" x\n ", "$$")), {type: smd.Token.Heading_1, children: ["h"]})])
test_math("Math: a nested quote ends a $$ block in a quote",
    "> $$\n> > x",
    [math_quote(math_p("$$"), math_quote(math_p("x")))])
test_math("Math: a $$ block in a list in a quote",
    "> - $$\n>   x\n>   $$",
    [math_quote(math_list([math_block(" x\n ")]))])

/* A display block written from its first line of TeX, then ended without its closer — at a
   blank line or a line that opens a block — was not maths (Pandoc): set_attr(Unclosed, opener)
   tells the renderer, just before its end_token. Closed by a closer, or still open at the
   end, it is maths and gets no attribute. */
test_math("Math: a blank line inside a $$ block: the block is unclosed",
    "$$\na\n\nb\n$$",
    [math_p(math_unclosed("a\n", "$$")), math_p("b", BR, "$$")])
test_math("Math: a $$ block closed by its closer is not unclosed",
    "$$\na\n$$",
    [math_p(math_block("a\n"))])
test_math("Math: a $$ block still open at the end is not unclosed",
    "$$\na\n",
    [math_p(math_block("a\n"))])
test_math("Math: a $$ block still open at the end of a line of TeX is not unclosed",
    "$$\na\n-",
    [math_p(math_block("a\n-"))])

/**
 * A renderer that logs its calls.
 * @returns {smd.Renderer<(string | number)[][]>} */
const log_renderer = () => ({
    data     : [],
    add_token: (log, type)        => {log.push(["add_token", type])},
    end_token: (log)              => {log.push(["end_token"])},
    add_text : (log, text)        => {log.push(["add_text", text])},
    set_attr : (log, type, value) => {log.push(["set_attr", type, value])},
})
/**
 * The calls made on the Equation_Block: set_attr is made once, on it, just before its end_token.
 * @param {string} title
 * @param {string} markdown
 * @param {string | null} unclosed - the opener set_attr is called with, or null for no call
 */
function test_unclosed_call(title, markdown, unclosed) {
    test_every_write(title, markdown, log_renderer, (renderer, how) => {
        const log   = renderer.data
        const start = log.findIndex(call => "add_token" === call[0] && smd.Token.Equation_Block === call[1])
        assert.notEqual(start, -1, how + ": no Equation_Block")
        let depth = 0, end = start
        for (; end < log.length; end += 1) {
            if ("add_token" === log[end][0]) depth += 1
            if ("end_token" === log[end][0] && 0 === (depth -= 1)) break
        }
        const attrs = log.filter(call => "set_attr" === call[0])
        if (null === unclosed) {
            assert.deepEqual(attrs, [], how)
        } else {
            assert.deepEqual(attrs, [["set_attr", smd.Attr.Unclosed, unclosed]], how)
            assert.deepEqual(log[end - 1], ["set_attr", smd.Attr.Unclosed, unclosed], how + ": not just before end_token")
        }
    })
}
test_unclosed_call("Math: set_attr(Unclosed, \"$$\") at a blank line",            "$$\na\n\nb",          "$$")
test_unclosed_call("Math: set_attr(Unclosed, \"\\\\[\") at a whitespace-only line", "\\[\na\n  \nb",       "\\[")
test_unclosed_call("Math: set_attr(Unclosed) at a line that opens a block",       "$$\na\n# h\nb",       "$$")
test_unclosed_call("Math: no set_attr on a block closed by its closer",           "$$\na\n$$\n\nb",      null)
test_unclosed_call("Math: no set_attr on a block open at the end",                "$$\na\n",             null)

/* The default renderer turns an unclosed block back into its text: the opener, a newline and
   the TeX, as Pandoc reads it (\[ is the escaped bracket [) */
test_default_renderer("Math: an unclosed $$ block is text",
    "$$\na\n\nb\n$$",
    "<p>$$\na\n</p><p>b<br>$$</p>")
test_default_renderer("Math: an unclosed \\[ block is text",
    "\\[\na\n\nb",
    "<p>[\na\n</p><p>b</p>")
test_default_renderer("Math: a $$ block ended by a heading is text",
    "Some $$\nx\n# h",
    "<p>Some $$\nx\n</p><h1>h</h1>")
test_default_renderer("Math: a closed $$ block is an equation-block",
    "$$\na\n$$",
    "<p><equation-block>a\n</equation-block></p>")
test_default_renderer("Math: a $$ block open at the end is an equation-block",
    "$$\na\n",
    "<p><equation-block>a\n</equation-block></p>")

/* A table row ends with its line: a $$ or \[ ending it is text, never a block over the next
   lines, as with maths off */
test_math("Math: $$ ending a table row's line is text",
    "| a $$\n| b |",
    [math_table(math_row(" a $$"), math_row(" b "))])
test_math("Math: \\[ ending a table row's line is text",
    "| a \\[\n| b |",
    [math_table(math_row(" a ["), math_row(" b "))])
test_math("Math: $$ ending a table row's line opens no block over the next line",
    "| a $$\nnext $x$",
    [math_table(math_row(" a $$")), math_p("next ", math_inline("x"))])

/* Tables: a row without its closing pipe ends with its line (GFM), a row without a delimiter
   row before it is a row of the same table, a blank line ends the table, and in a quote each
   line's > is the quote's. Maths on and off, whole, char by char and at every split. */
/** @type {(...children: Children) => Test_Renderer_Node} */
const table_quote = (...children) => ({type: smd.Token.Blockquote, children})
for (const [mode, options] of /** @type {const} */ ([["on", undefined], ["off", {math: false}]])) {
    test_math("Table, maths "+mode+": rows without their closing pipe",
        "| a | b\n|---|---|\n| c | d |",
        [math_table(math_row(" a ", " b"), math_row(" c ", " d "))], options)
    test_math("Table, maths "+mode+": no closing pipe anywhere",
        "| a | b\n|---|---\n| c | d",
        [math_table(math_row(" a ", " b"), math_row(" c ", " d"))], options)
    test_math("Table, maths "+mode+": no delimiter row, a row without its closing pipe",
        "| a\n| b |\n| c |",
        [math_table(math_row(" a"), math_row(" b "), math_row(" c "))], options)
    test_math("Table, maths "+mode+": no delimiter row",
        "| a |\n| b |\n| c |",
        [math_table(math_row(" a "), math_row(" b "), math_row(" c "))], options)
    test_math("Table, maths "+mode+": inline code left open in a row ends with it",
        "| a `b\n| c |",
        [math_table({type: smd.Token.Table_Row, children: [{type: smd.Token.Table_Cell,
            children: [" a ", {...math_code("b"), attrs: {[smd.Attr.Unclosed]: "`"}}]}]}, math_row(" c "))], options)
    test_math("Table, maths "+mode+": a line that is no row ends the table",
        "| a\nx",
        [math_table(math_row(" a")), math_p("x")], options)
    test_math("Table, maths "+mode+": a list after the first row",
        "| a |\n- item",
        [math_table(math_row(" a ")), math_list("item")], options)
    test_math("Table, maths "+mode+": a blank line after the first row ends the table",
        "| a |\n\nx",
        [math_table(math_row(" a ")), math_p("x")], options)
    test_math("Table, maths "+mode+": a whitespace-only line after the first row ends the table",
        "| a\n  \nx",
        [math_table(math_row(" a")), math_p("x")], options)
    test_math("Table, maths "+mode+": a line without a leading pipe after the rows ends the table",
        "| a |\n|---|\nx",
        [math_table(math_row(" a ")), math_p("x")], options)
    test_math("Table, maths "+mode+": a whitespace-only line after the rows ends the table",
        "| a |\n|---|\n  \nx",
        [math_table(math_row(" a ")), math_p("x")], options)
    test_math("Table, maths "+mode+": spaces at the end write nothing",
        "| a |\n| b |\n  ",
        [math_table(math_row(" a "), math_row(" b "))], options)
    test_math("Table, maths "+mode+": a paragraph after a table without closing pipes",
        "| a | b\n|---|---|\n| c | d\n\nafter",
        [math_table(math_row(" a ", " b"), math_row(" c ", " d")), math_p("after")], options)
    test_math("Table, maths "+mode+": in a quote",
        "> | a |\n> |---|\n> | b |",
        [table_quote(math_table(math_row(" a "), math_row(" b ")))], options)
    test_math("Table, maths "+mode+": in a quote, without closing pipes",
        "> | a\n> | b",
        [table_quote(math_table(math_row(" a"), math_row(" b")))], options)
    test_math("Table, maths "+mode+": in a quote, then a blank quote line",
        "> | a |\n>\n> x",
        [table_quote(math_table(math_row(" a ")), math_p("x"))], options)
    test_math("Table, maths "+mode+": in a quote, then a blank line",
        "> | a |\n\n> x",
        [table_quote(math_table(math_row(" a "))), table_quote(math_p("x"))], options)
    test_math("Table, maths "+mode+": in a list item, without closing pipes",
        "- item\n  | a | b\n  |---|---|\n  | c | d",
        [math_list(["item", math_table(math_row(" a ", " b"), math_row(" c ", " d"))])], options)
}

/* Text given back is parsed again, so a later formula in the paragraph is still maths
   (Pandoc retries at the next opener) */
test_math("Math: a price, then \\(…\\) formulas",
    "If each item costs $5 and you buy \\(n\\) items, the total is \\(5n\\) dollars.",
    [math_p("If each item costs $5 and you buy ", math_inline("n"),
        " items, the total is ", math_inline("5n"), " dollars.")])
test_math("Math: a price, an unclosed \\(, then a $ formula",
    "$5 for \\(n items, total $5n$",
    [math_p("$5 for (n items, total ", math_inline("5n"))])

/* While streaming: a price holds back one line, or one cell, not what follows it */
test_steps("Math: a list after a price streams item by item", [
    ["Plans start at $5 and include:\n", [math_p("Plans start at ")]],
    ["- Storage\n",                      [math_p("Plans start at $5 and include:"), math_list("Storage")]],
    ["- Support\n",                      [math_p("Plans start at $5 and include:"), math_list("Storage", "Support")]],
])
test_steps("Math: a table after a price streams row by row", [
    ["| Plan | Price |\n|---|---|\n", [math_table(math_row(" Plan ", " Price "))]],
    ["| Basic | $5 |\n",              [math_table(math_row(" Plan ", " Price "), math_row(" Basic ", " $5 "))]],
    ["| Pro | 12 € |\n",              [math_table(math_row(" Plan ", " Price "), math_row(" Basic ", " $5 "),
                                                 math_row(" Pro ", " 12 € "))]],
])

/* No formula is that long: held past 1024 characters (4096 for display), it was text */
test_math("Math: a formula of 1000 characters",
    "$" + "x".repeat(1000) + "$",
    [math_p(math_inline("x".repeat(1000)))])
test_math("Math: a formula past 1024 characters is text",
    "$" + "x".repeat(1100) + "$",
    [math_p("$" + "x".repeat(1100) + "$")])
// Whole and char by char only: every two-chunk split of 4 KB is 4000 parses of 4 KB.
test_single_write("Math: a display formula of 4000 characters",
    "$$" + "x".repeat(4000) + "$$",
    [math_p(math_block("x".repeat(4000)))])
test_single_write("Math: a display formula past 4096 characters is text",
    "$$" + "x".repeat(4200) + "$$",
    [math_p("$$" + "x".repeat(4200) + "$$")])
test_steps("Math: a price in a long paragraph shows as text past the limit", [
    ["costs $5 " + "word ".repeat(250), [math_p(("costs $5 " + "word ".repeat(250)).trimEnd())]],
])

/* The work stays linear: text given back a second time holds no \( \[ $$ formula */
test_math("Math: unclosed \\( and $ in turn",
    "\\( $a ".repeat(200),
    [math_p("( $a ".repeat(200))])
test_time("Math: unclosed \\( and $ in turn, 48 KB",
    "\\( $a ".repeat(8000), 1000)
test_time("Math: unclosed \\( and \\[ in turn, 94 KB",
    "\\( \\[ ".repeat(16000), 500)
test_time("Math: a price over 32000 lines, 625 KB",
    "Costs $5 per unit\n" + "word word word word\n".repeat(32000), 2000)

/* The end of the input closes or gives back what is held, and nothing of it is written
   into a formula. $$ or \[ with nothing after it is text. */
for (const [mode, options] of /** @type {const} */ ([["on", undefined], ["off", MATH_OFF]])) {
    test_math("Maths "+mode+": the end after a backslash in a held formula",
        "x $5 ![img \\",
        [math_p("x $5 ", {type: smd.Token.Image, attrs: {[smd.Attr.Unclosed]: "!["}, children: ["img \\"]})],
        options)
    test_math("Maths "+mode+": the end after a backslash after $$",
        "$$1![\\",
        [math_p("$$1", {type: smd.Token.Image, attrs: {[smd.Attr.Unclosed]: "!["}, children: ["\\"]})],
        options)
    test_math("Maths "+mode+": $$ at the end",
        "costs $$",
        [math_p("costs $$")],
        options)
    test_math("Maths "+mode+": \\[ at the end",
        "costs \\[",
        [math_p("costs [")],
        options)

    /* No autolink right after a $ (GFM), maths or not */
    test_math("Maths "+mode+": no autolink after $$",
        "$$http://ex.com x",
        [math_p("$$http://ex.com x")],
        options)
    test_math("Maths "+mode+": no autolink after US$",
        "US$http://ex.com x",
        [math_p("US$http://ex.com x")],
        options)
    test_math("Maths "+mode+": no autolink after \\$",
        "\\$http://ex.com x",
        [math_p("$http://ex.com x")],
        options)
    test_math("Maths "+mode+": an autolink on the line after a $",
        "x$\nhttp://ex.com",
        [math_p("x$", BR, {
            type    : smd.Token.Raw_URL,
            attrs   : {[smd.Attr.Href]: "http://ex.com"},
            children: ["http://ex.com"],
        })],
        options)
    test_math("Maths "+mode+": an autolink after a $ and a <br>",
        "x$<br>http://ex.com",
        [math_p("x$", BR, {
            type    : smd.Token.Raw_URL,
            attrs   : {[smd.Attr.Href]: "http://ex.com"},
            children: ["http://ex.com"],
        })],
        options)
    test_math("Maths "+mode+": an underscore after a line break opens, the ones inside a word do not",
        "snake\n_case_name and snake<br>_case_",
        [math_p("snake", BR, {type: smd.Token.Italic_Und, attrs: {[smd.Attr.Unclosed]: "_"},
            children: ["case_name and snake", BR, {type: smd.Token.Italic_Und, children: ["case"]}]})],
        options)
    test_math("Maths "+mode+": an autolink after $ and a space",
        "$ http://ex.com x",
        [math_p("$ ", {
            type    : smd.Token.Raw_URL,
            attrs   : {[smd.Attr.Href]: "http://ex.com"},
            children: ["http://ex.com"],
        }, " x")],
        options)
}


/*
 A mark, a bracket or a backtick that is never closed: the renderer has the token already, so
 set_attr(UNCLOSED, opener) says it was text, just before its end_token.
*/

/** @param {smd.Token} type @param {string} opener @param {...*} children */
const unclosed = (type, opener, ...children) => ({type, children, attrs: {[smd.Attr.Unclosed]: opener}})
/** @param {smd.Token} type @param {...*} children */
const node = (type, ...children) => ({type, children})
/** @param {string} href @param {...*} children */
const link = (href, ...children) => ({type: smd.Token.Link, children, attrs: {[smd.Attr.Href]: href}})
const {Paragraph, Italic_Ast, Italic_Und, Strong_Ast, Strong_Und, Strike, Code_Inline, Link} = smd.Token

/** @type {[string, string, *[]][]} */
const UNCLOSED_CASES = [
    ["an underscore before a word", "La méthode _onItsCall appelle.",
        ["La méthode ", unclosed(Italic_Und, "_", "onItsCall appelle.")]],
    ["a power, then real bold", "dépasse 2**31 ms, puis **gras** fin.",
        ["dépasse 2", unclosed(Strong_Ast, "**", "31 ms, puis ", node(Strong_Ast, "gras"), " fin.")]],
    ["a power, then real bold in brackets", "2**31 (**gras**) et «**fin**»",
        ["2", unclosed(Strong_Ast, "**", "31 (", node(Strong_Ast, "gras"), ") et «", node(Strong_Ast, "fin"), "»")]],
    ["two globs, then real bold", "les *.test.ts et *.spec.ts sont **lus**.",
        ["les ", unclosed(Italic_Ast, "*", ".test.ts et ",
            unclosed(Italic_Ast, "*", ".spec.ts sont ", node(Strong_Ast, "lus"), "."))]],
    ["Python's arguments", "def f(*args, **kwargs) accepte",
        ["def f(", unclosed(Italic_Ast, "*", "args, ", unclosed(Strong_Ast, "**", "kwargs) accepte"))]],
    ["an underscore inside a word closes nothing", "_snake_case_ ok",
        [node(Italic_Und, "snake_case"), " ok"]],
    ["two underscores inside a word close nothing", "__snake__case__ ok",
        [node(Strong_Und, "snake__case"), " ok"]],
    ["a star between spaces is text", "**gras 2 * 3**", [node(Strong_Ast, "gras 2 * 3")]],
    ["two stars between spaces are text", "*a 2 ** 3 b*", [node(Italic_Ast, "a 2 ** 3 b")]],
    ["a star after a word and before punctuation is text", "STEP_*, ACTIVITY_* et *vrai*",
        ["STEP_*, ACTIVITY_* et ", node(Italic_Ast, "vrai")]],
    ["bold inside a word", "mot**collé**mot", ["mot", node(Strong_Ast, "collé"), "mot"]],
    ["bold closed against punctuation", "**Attention :**texte",
        [node(Strong_Ast, "Attention :"), "texte"]],
    ["a mark closes over one left open inside it", "**gras *pas fini** suite",
        [node(Strong_Ast, "gras ", unclosed(Italic_Ast, "*", "pas fini")), " suite"]],
    ["one star closes nothing in bold", "**Prix* : 5**", [node(Strong_Ast, "Prix* : 5")]],
    ["a run too many of stars is text", "Mot de passe : ***** fin", ["Mot de passe : ***** fin"]],
    ["two unclosed strikes", "a ~~b ~~c", ["a ", unclosed(Strike, "~~", "b ", unclosed(Strike, "~~", "c"))]],
    ["one tilde is text", "~x~ environ ~5 min", ["~x~ environ ~5 min"]],
    ["brackets that are no link", "tableau[0] puis [INST]",
        ["tableau", unclosed(Link, "[", "0]"), " puis ", unclosed(Link, "[", "INST]")]],
    ["a bracket never closed", "Texte [avec *crochet*",
        ["Texte ", unclosed(Link, "[", "avec ", node(Italic_Ast, "crochet"))]],
    ["a backtick alone, and the space after it", "Un accent grave ` seul.",
        ["Un accent grave ", unclosed(Code_Inline, "` ", "seul.")]],
    ["two backticks never closed", "Un ``code", ["Un ", unclosed(Code_Inline, "``", "code")]],
    ["bold the reply ends in", "Voici un **gras pas fini",
        ["Voici un ", unclosed(Strong_Ast, "**", "gras pas fini")]],
    ["bold in bold the reply ends in", "**a ***b",
        [unclosed(Strong_Ast, "**", "a ", unclosed(Strong_Ast, "**", unclosed(Italic_Ast, "*", "b")))]],
]
for (const [title, md, children] of UNCLOSED_CASES) {
    const expected = [node(Paragraph, ...children)]
    test_single_write("Unclosed: " + title, md, expected)
    test_chunked_write("Unclosed: " + title, md, expected)
}

test_single_write("Unclosed: each block ends its own marks",
    "# *a\n**b\n\n- *c\n- d\n\n> _e",
    [
        node(smd.Token.Heading_1, unclosed(Italic_Ast, "*", "a")),
        node(Paragraph, unclosed(Strong_Ast, "**", "b")),
        node(smd.Token.List_Unordered,
            node(smd.Token.List_Item, unclosed(Italic_Ast, "*", "c")),
            node(smd.Token.List_Item, "d")),
        node(smd.Token.Blockquote, node(Paragraph, unclosed(Italic_Und, "_", "e"))),
    ]
)

test_steps("Unclosed: said when the reply ends, not before", [
    ["Voici un **gras pas", [node(Paragraph, "Voici un ", node(Strong_Ast, "gras pas"))]],
    [" fini",               [node(Paragraph, "Voici un ", node(Strong_Ast, "gras pas fini"))]],
    [null,                  [node(Paragraph, "Voici un ", unclosed(Strong_Ast, "**", "gras pas fini"))]],
])

test_default_renderer("Unclosed marks go back to text",
    "2**31 puis **gras**, `a, t[0]",
    "<p>2**31 puis <strong>gras</strong>, `a, t[0]</p>")
test_default_renderer("Unclosed bracket around bold", "[a **b** c", "<p>[a <strong>b</strong> c</p>")

{
    let deep = unclosed(Italic_Ast, "*", "a " + "*a ".repeat(5) + "b")
    for (let i = 1; i < 20; i += 1) deep = unclosed(Italic_Ast, "*", "a ", deep)
    test_single_write("Unclosed: marks nested too deep are text", "*a ".repeat(25) + "b", [node(Paragraph, deep)])
}
for (const mark of ["*", "_", "~", "*a ", "**a ", "_a ", "~~a ", "a*", "[", "[a", "[a]"]) {
    test_time("Unclosed: 20 000 characters of " + JSON.stringify(mark), mark.repeat(20_000 / mark.length), 100)
}


/*
 Code spans, and the pipe that ends a table's cell whatever is open in it
*/

/** @param {...*} rows - arrays of cells, a cell being its children */
const table = (...rows) => node(smd.Token.Table, ...rows.map(cells =>
    node(smd.Token.Table_Row, ...cells.map((/** @type {*} */ children) => node(smd.Token.Table_Cell, ...children)))))
/** @param {string} text */
const code = (text) => node(Code_Inline, text)

/** @type {[string, string, *[]][]} */
const CODE_CASES = [
    ["a newline is a space", "`a\nb` c", [node(Paragraph, code("a b"), " c")]],
    ["an indented line after a newline", "`a\n   b`", [node(Paragraph, code("a b"))]],
    ["a newline before the closer, and a space after the opener", "x ` a\n` y", [node(Paragraph, "x ", code("a"), " y")]],
    ["a blank line ends it", "x `a\n\nb` c", [
        node(Paragraph, "x ", unclosed(Code_Inline, "`", "a")),
        node(Paragraph, "b", unclosed(Code_Inline, "` ", "c"))]],
    ["a list ends it", "x `a\n- b", [
        node(Paragraph, "x ", unclosed(Code_Inline, "`", "a")),
        node(smd.Token.List_Unordered, node(smd.Token.List_Item, "b"))]],
    ["three backticks inside one", "x `a```b` c", [node(Paragraph, "x ", code("a```b"), " c")]],
    ["one backtick inside two", "x ``a`b`` c", [node(Paragraph, "x ", code("a`b"), " c")]],
    ["two backticks after one", "x `a`` b", [node(Paragraph, "x ", unclosed(Code_Inline, "`", "a`` b"))]],
    ["a backtick between spaces", "x `` `a` `` c", [node(Paragraph, "x ", code("`a`"), " c")]],
    ["a space on one side is kept", "x `> ` c", [node(Paragraph, "x ", code("> "), " c")]],
    ["a space on both sides is dropped", "x ` > ` c", [node(Paragraph, "x ", code(">"), " c")]],
    ["only a space", "x ` ` c", [node(Paragraph, "x ", code(" "), " c")]],
    ["a backslash is text", "x `a\\` c", [node(Paragraph, "x ", code("a\\"), " c")]],
    ["an escaped pipe in a cell", "| `a\\|b` | c |", [table([[" ", code("a|b"), " "], [" c "]])]],
    ["a backslash in a cell", "| `a\\b\\` | c |", [table([[" ", code("a\\b\\"), " "], [" c "]])]],
    ["a pipe ends the cell", "| `a | b` |", [table([[" ", unclosed(Code_Inline, "`", "a ")], [" b", unclosed(Code_Inline, "` ")]])]],
]

for (const [title, md, expected] of CODE_CASES) {
    test_single_write("Code span: " + title, md, expected)
    test_chunked_write("Code span: " + title, md, expected)
}

/** @type {[string, string, *[]][]} */
const CELL_CASES = [
    ["a glob", "| *.tsx | demo |", [[" ", unclosed(Italic_Ast, "*", ".tsx ")], [" demo "]]],
    ["bold and a bracket", "| **a [b | c |", [[" ", unclosed(Strong_Ast, "**", "a ", unclosed(Link, "[", "b "))], [" c "]]],
    ["a link cut by it", "| [a](b | c |", [[" ", unclosed(Link, "[", "a]"), "(b "], [" c "]]],
    ["an escaped one is text", "| **a \\| b** | c |", [[" ", node(Strong_Ast, "a | b"), " "], [" c "]]],
]
for (const [title, md, cells] of CELL_CASES) {
    test_single_write("A cell ends at its pipe: " + title, md, [table(cells)])
    test_chunked_write("A cell ends at its pipe: " + title, md, [table(cells)])
}

for (const mark of ["`", "`a ", "` ", "``a` "]) {
    test_time("Code span: 20 000 characters of " + JSON.stringify(mark), "a " + mark.repeat(20_000 / mark.length), 100)
}

/*
 Where an address ends: in the text, between < and >, in a link and in a picture
*/

/** @param {string} href @param {string=} text */
const url = (href, text) => ({type: smd.Token.Raw_URL, children: [text ?? href], attrs: {[smd.Attr.Href]: href}})
/** @param {string} src @param {...*} children */
const image = (src, ...children) => ({type: smd.Token.Image, children, attrs: {[smd.Attr.Src]: src}})

/** @type {[string, *[]][]} */
const ADDRESS_CASES = [
    /* in the text */
    ["Voir https://e.com/docs.", ["Voir ", url("https://e.com/docs"), "."]],
    ["https://e.com/docs... fin", [url("https://e.com/docs"), "... fin"]],
    ["(https://e.com/a)", ["(", url("https://e.com/a"), ")"]],
    ["(voir https://e.com/wiki/Python_(langage)).", ["(voir ", url("https://e.com/wiki/Python_(langage)"), ")."]],
    ["https://e.com/a.b,c?d=1&e=2#f, puis", [url("https://e.com/a.b,c?d=1&e=2#f"), ", puis"]],
    ["\"https://e.com/a\" et « https://e.com »", ["\"", url("https://e.com/a"), "\" et « ", url("https://e.com"), " »"]],
    ["voir:https://e.com", ["voir:", url("https://e.com")]],
    ["访问https://e.com 吧", ["访问", url("https://e.com"), " 吧"]],
    ["xhttps://e.com", ["xhttps://e.com"]],
    ["**https://e.com/x**", [node(Strong_Ast, url("https://e.com/x"))]],
    ["_https://e.com/a_b_ fin", [node(Italic_Und, url("https://e.com/a_b")), " fin"]],
    ["~~https://e.com/x~~.", [node(Strike, url("https://e.com/x")), "."]],
    ["https://e.com/a*b*c", [url("https://e.com/a*b*c")]],
    ["https://e.com/é%20x", [url("https://e.com/%C3%A9%20x", "https://e.com/é%20x")]],
    ["https://e.com/a<br>b", [url("https://e.com/a"), BR, "b"]],
    ["https:// et http://", ["https:// et http://"]],
    ["www.e.com, www. et wwww.e.com", [url("http://www.e.com", "www.e.com"), ", www. et wwww.e.com"]],
    ["<a href=\"https://e.com\" b='https://e.com' c=https://e.com>", ["<a href=\"https://e.com\" b='https://e.com' c=https://e.com>"]],
    /* between < and > */
    ["<https://e.com> <mailto:a@e.com>", [url("https://e.com"), " ", url("mailto:a@e.com")]],
    ["<a.b@e.com>", [url("mailto:a.b@e.com", "a.b@e.com")]],
    ["<https://e.com/a b>", ["<", url("https://e.com/a"), " b>"]],
    ["Promise<void> et <My*Button*> a<b>c", ["Promise<void> et <My", node(Italic_Ast, "Button"), "> a<b>c"]],
    ["1<2 et <", ["1<2 et <"]],
    ["[<https://e.com> et **https://e.com**](u)", [link("u", "<https://e.com> et ", node(Strong_Ast, "https://e.com"))]],
    /* in a link */
    ["[a](u \"titre\") [a](u 'ti)tre') [a](u (titre))", [link("u", "a"), " ", link("u", "a"), " ", link("u", "a")]],
    ["[a](u \"un \\\"mot\\\")\") b", [link("u", "a"), " b"]],
    ["[a](<u v>) [a](<x)y> \"t\")", [link("u%20v", "a"), " ", link("x)y", "a")]],
    ["[a](x_(y)) [a](x\\)y) [a]( u )", [link("x_(y)", "a"), " ", link("x)y", "a"), " ", link("u", "a")]],
    ["[a](é%20%) [a]()", [link("%C3%A9%20%", "a"), " ", link("", "a")]],
    ["[a](u v) **b**", [unclosed(Link, "[", "a]"), "(u v) ", node(Strong_Ast, "b")]],
    ["[a](voir [b](u))", [unclosed(Link, "[", "a]"), "(voir ", link("u", "b"), ")"]],
    ["[a](<u>v)", [unclosed(Link, "[", "a]"), "(<u>v)"]],
    ["[a](u", [unclosed(Link, "[", "a]"), "(u"]],
    ["[a](u \"t", [unclosed(Link, "[", "a]"), "(u \"t"]],
    ["[a](u\nb", [unclosed(Link, "[", "a]"), "(u", BR, "b"]],
    /* in a picture */
    ["![a](u \"t\") ![a](x_(y))", [image("u", "a"), " ", image("x_(y)", "a")]],
    ["[![b](i.svg)](u)", [link("u", image("i.svg", "b"))]],
    ["[a ![b [c]](i.svg) d](u)", [link("u", "a ", image("i.svg", "b [c]"), " d")]],
    ["![**alt** riche](u)", [image("u", node(Strong_Ast, "alt"), " riche")]],
    ["![un_nom `x` <br> https://e.com](u)", [image("u", "un_nom `x` <br> https://e.com")]],
    ["![a\nb](u)", [image("u", "a b")]],
    ["![a] b", [unclosed(smd.Token.Image, "![", "a]"), " b"]],
    ["![a](u", [unclosed(smd.Token.Image, "![", "a]"), "(u"]],
]
for (const [md, children] of ADDRESS_CASES) {
    const expected = [node(Paragraph, ...children)]
    test_single_write("Address: " + md, md, expected)
    test_chunked_write("Address: " + md, md, expected)
}
{
    const expected = [
        node(Paragraph, unclosed(smd.Token.Image, "![", "a")),
        node(Paragraph, "b ", node(Strong_Ast, "c"))]
    test_single_write("Address: a blank line ends a picture never closed", "![a\n\nb **c**", expected)
    test_chunked_write("Address: a blank line ends a picture never closed", "![a\n\nb **c**", expected)
}
test_single_write("Address: a cell ends at its pipe, in an address too",
    "| https://e.com/a|b | <https://e.com|c> |",
    [table([[" ", url("https://e.com/a")], ["b "], [" <", url("https://e.com")], ["c> "]])])

for (const [first, repeat] of [
    ["[a](", "("], ["[a](", "()"], ["[a](", "x[a]("], ["[a](u \"", "x"], ["[a](u ", "\\\""], ["[a](<", "x"],
    ["https://a.b/", ")"], ["https://a.b/", "."], ["https://a.b/", "()"], ["https://a.b/", "("], ["", "https://a.b/)"],
    ["", "["], ["", "!["], ["", "[a]("], ["", "<a"], ["<", "a"], ["", "<a:"],
]) {
    test_time("Address: 20 000 characters of " + JSON.stringify(first) + " then " + JSON.stringify(repeat),
        first + repeat.repeat(20_000 / repeat.length), 100)
}

/*
 What a list item and a quote hold: the indentation of a line says which one it is in
*/

/** @param {...*} children */
const li = (...children) => node(smd.Token.List_Item, ...children)
/** @param {...*} items */
const ul = (...items) => node(smd.Token.List_Unordered, ...items)
/** @param {...*} items */
const ol = (...items) => node(smd.Token.List_Ordered, ...items)
/** @param {...*} children */
const quote = (...children) => node(smd.Token.Blockquote, ...children)
/** @param {...*} children */
const para = (...children) => node(Paragraph, ...children)
/** @param {string} text */
const fence = (text) => node(smd.Token.Code_Fence, text)
/** @param {string} text */
const block = (text) => node(smd.Token.Code_Block, text)
const rule = node(smd.Token.Rule)

/** @type {[string, string, *[]][]} */
const CONTAINER_CASES = [
    /* a paragraph and its list */
    ["a paragraph after a nested list", "- a\n  - b\n\nText", [ul(li("a", ul(li("b")))), para("Text")]],
    ["a paragraph in an item", "1. **a**\n\n   Text.\n\n2. b", [ol(li(node(Strong_Ast, "a"), para("Text.")), li("b"))]],
    ["two paragraphs in an item", "- a\n\n  b\n  c\n\n  d\n- e", [ul(li("a", para("b", BR, "c"), para("d")), li("e"))]],
    ["each paragraph in its own item", "- a\n  - b\n\n    in b\n\n  in a\n\nout",
        [ul(li("a", ul(li("b", para("in b"))), para("in a"))), para("out")]],
    ["three levels", "1. a\n   1. b\n      1. c\n\n         in c\n\n      in b\n\n   in a",
        [ol(li("a", ol(li("b", ol(li("c", para("in c"))), para("in b"))), para("in a")))]],
    ["a paragraph not indented enough is out", "1. a\n\n  Text", [ol(li("a")), para("Text")]],
    ["items apart", "- a\n\n- b\n\n\n- c", [ul(li("a"), li("b"), li("c"))]],
    ["two blank lines in an item", "- a\n\n\n  b", [ul(li("a", para("b")))]],
    ["more spaces after the marker", "-   a\n\n    b\n\n  c", [ul(li("a", para("b"))), para("c")]],
    /* blocks in an item */
    ["a table", "1. a\n\n   | x |\n   |---|\n   | y |\n\n2. b", [ol(li("a", table([[" x "]], [[" y "]])), li("b"))]],
    ["a table, then an item right after it", "1. a\n   | x |\n   |---|\n2. b", [ol(li("a", table([[" x "]])), li("b"))]],
    ["a code fence", "- a\n\n  ```\n  b\n    c\n\n  d\n  ```\n\n- e", [ul(li("a", fence("b\n  c\n\nd")), li("e"))]],
    ["a fence indented more than its item", "1. a\n    ```\n    b\n     c\n    ```\n2. d", [ol(li("a", fence("b\n c")), li("d"))]],
    ["a fence's line that is out of the item ends both", "- a\n  ```\n  b\nc", [ul(li("a", fence("b"))), para("c")]],
    ["a quote", "1. a\n\n   > b\n   > c\n\n2. d", [ol(li("a", quote(para("b", BR, "c"))), li("d"))]],
    ["a heading", "1. a\n\n   ## b\n\n   c\n2. d", [ol(li("a", node(smd.Token.Heading_2, "b"), para("c")), li("d"))]],
    ["a heading, then text right after it", "- a\n  ## b\n  c", [ul(li("a", node(smd.Token.Heading_2, "b"), "c"))]],
    ["a rule", "1. a\n\n   ---\n\n2. b", [ol(li("a", rule), li("b"))]],
    ["an indented code block", "- a\n\n      b\n        c\n\n  d", [ul(li("a", block("b\n  c"), para("d")))]],
    ["a code block goes on over a blank line", "    a\n\n    b\n\nc", [block("a\n\nb"), para("c")]],
    /* a block that starts with its item */
    ["a quote on the marker's line", "- > a\n- b", [ul(li(quote(para("a"))), li("b"))]],
    ["a heading on the marker's line", "- ## a\n- b", [ul(li(node(smd.Token.Heading_2, "a")), li("b"))]],
    ["a fence on the marker's line", "- ```js\n  a\n  ```\n- b",
        [ul(li({...fence("a"), attrs: {[smd.Attr.Lang]: "js"}}), li("b"))]],
    ["a list on the marker's line", "- - a\n  - b\n- c", [ul(li(ul(li("a"), li("b"))), li("c"))]],
    ["a pipe on the marker's line is text", "- | a |", [ul(li("| a |"))]],
    ["a hash and a word on the marker's line", "- #tag", [ul(li("#tag"))]],
    ["code on the marker's line", "- `a` b", [ul(li(code("a"), " b"))]],
    ["an empty item", "- \n- a", [ul(li(), li("a"))]],
    /* quotes */
    ["a paragraph after a list in a quote", "> - a\n>\n> text", [quote(ul(li("a")), para("text"))]],
    ["two lists in a quote", "> - a\n> - b\n>\n> 1. c\n\nd", [quote(ul(li("a"), li("b")), ol(li("c"))), para("d")]],
    ["a paragraph in an item in a quote", "> - a\n>\n>   b\n>\n> c", [quote(ul(li("a", para("b"))), para("c"))]],
    ["a code fence in a quote", "> ```\n> a\n>   b\n>\n> c\n> ```\n> d", [quote(fence("a\n  b\n\nc"), para("d"))]],
    ["a fence without spaces after the >", ">```\n>a\n>```", [quote(fence("a"))]],
    ["a fence never closed ends with its quote", "> ```\n> a\n\nb", [quote(fence("a")), para("b")]],
    ["a fence in an item in a quote", "> - a\n>   ```\n>   b\n>   ```\n> - c", [quote(ul(li("a", fence("b")), li("c")))]],
    ["a heading after a quote", "> a\n# b", [quote(para("a")), node(smd.Token.Heading_1, "b")]],
    ["a code block in a quote", ">     a\n>     b", [quote(block("a\nb"))]],
    ["a quote in an item, twice", "- > a\n  > b\n\n  > c", [ul(li(quote(para("a", BR, "b")), quote(para("c"))))]],
    ["a quote after an item that has one", "- a\n  > b\n\n> c", [ul(li("a", quote(para("b")))), quote(para("c"))]],
    /* what a fence holds */
    ["tabs in a fence", "```\n\ta\n\t\tb\n```", [fence("\ta\n\t\tb")]],
    ["tabs in a fence in an item", "- a\n\n\t```\n\tb\n\t```", [ul(li("a", fence("b")))]],
    ["a fence that opens the reply's end", "a\n```js\nb\n", [para("a"), {...fence("b"), attrs: {[smd.Attr.Lang]: "js"}}]],
    ["code between three backticks on a paragraph's second line", "a\n```b``` c", [para("a", BR, code("b"), " c")]],
    ["code between three backticks in an item", "- ```b``` c", [ul(li(code("b"), " c"))]],
    ["blank lines in a fence", "```\n\na\n\n\nb\n\n```", [fence("\na\n\n\nb\n")]],
]
for (const [title, md, expected] of CONTAINER_CASES) {
    test_single_write("Container: " + title, md, expected)
    test_chunked_write("Container: " + title, md, expected)
}

for (const [first, repeat] of [
    ["", ">"], ["", "> "], ["", "- "], ["", "1. "], ["", "- a\n"], ["", "- a\n\n"], ["- a\n", "\n"], ["```\n", "\n"], ["```\n", "``\n"],
    ["```\n", " "], ["    a\n", "\n"], ["", " "], ["- a\n", "  - b\n"], ["> ```\n", "> a\n"],
]) {
    test_time("Container: 20 000 characters of " + JSON.stringify(first) + " then " + JSON.stringify(repeat),
        first + repeat.repeat(20_000 / repeat.length), 100)
}
{
    /* each line one level deeper */
    let deep = ""
    for (let i = 0; deep.length < 20_000; i += 1) deep += "  ".repeat(i) + "- a\n"
    test_time("Container: lists nested in 20 000 characters", deep, 100)
    test_time("Container: 20 000 characters of markers on one line", "- ".repeat(10_000) + "a", 100)
}

/*
 A table's columns: their alignment, and the cells a short row lacks
*/

/** @param {string} align @param {...*} rows */
const aligned = (align, ...rows) => ({...table(...rows), attrs: {[smd.Attr.Align]: align}})

/** @type {[string, string, *[]][]} */
const COLUMN_CASES = [
    ["left, none and right", "| a | b | c |\n|:--|---|--:|\n| d | e | f |",
        [aligned("left,,right", [[" a "], [" b "], [" c "]], [[" d "], [" e "], [" f "]])]],
    ["center, without outer pipes on the line of dashes", "| a | b |\n :-: | -\n| c | d |",
        [aligned("center,", [[" a "], [" b "]], [[" c "], [" d "]])]],
    ["no alignment says nothing", "| a |\n| - |", [table([[" a "]])]],
    ["each table has its own", "|a|\n|-:|\n\n|b|\n|--|", [aligned("right", [["a"]]), table([["b"]])]],
    ["a short row", "|a|b|c|\n|-|-|-|\n|d|\n|e|f\n|g|h|i|",
        [table([["a"], ["b"], ["c"]], [["d"], [], []], [["e"], ["f"], []], [["g"], ["h"], ["i"]])]],
    ["a short row the reply ends in", "|a|b|\n|-|-|\n|d", [table([["a"], ["b"]], [["d"], []])]],
    ["a cell too many", "|a|\n|-|\n|b|c|", [table([["a"]], [["b"], ["c"]])]],
]
for (const [title, md, expected] of COLUMN_CASES) {
    test_single_write("Columns: " + title, md, expected)
    test_chunked_write("Columns: " + title, md, expected)
}
test_default_renderer("Columns: align on every cell of the column",
    "|a|b|\n|:-|-:|\n|c|\n\n|d|\n|-|",
    "<table><thead><tr><th align=\"left\">a</th><th align=\"right\">b</th></tr></thead>" +
    "<tbody><tr><td align=\"left\">c</td><td align=\"right\"></td></tr></tbody></table>" +
    "<table><thead><tr><th>d</th></tr></thead></table>")
test_time("Columns: a wide table of empty rows", "|a".repeat(5000) + "\n" + "|\n".repeat(5000), 100)
test_time("Columns: 20 000 characters of dashes and colons", "|a|\n" + "|:-:".repeat(5000), 100)

/*
 Closing hashes, 1), [X], ~~~, a number that starts a line, a last backslash, entities
*/

const h2 = (/** @type {...*} */ ...children) => node(smd.Token.Heading_2, ...children)
/** @param {string} number @param {...*} items */
const ol_from = (number, ...items) => ({...ol(...items), attrs: {[smd.Attr.Start]: number}})
const checked = {type: smd.Token.Checkbox, children: [], attrs: {[smd.Attr.Checked]: ""}}

/** @type {[string, string, *[]][]} */
const SMALL_CASES = [
    ["closing hashes", "## a ##\nb", [h2("a "), para("b")]],
    ["closing hashes and spaces", "## a **b** #  \nc", [h2("a ", node(Strong_Ast, "b"), " "), para("c")]],
    ["closing hashes the reply ends in", "## a ##", [h2("a ")]],
    ["hashes that close nothing", "## a # b #c C#\n", [h2("a # b #c C#")]],
    ["an escaped hash", "## a \\#", [h2("a #")]],
    ["a hash after a paragraph's space", "a #", [para("a #")]],
    ["1)", "1) a\n2) b\n\n   c", [ol(li("a"), li("b", para("c")))]],
    ["3)", "3) a", [ol_from("3", li("a"))]],
    ["1) after a paragraph", "a\n1) b", [para("a"), ol(li("b"))]],
    ["a year after a paragraph", "a\n2026. b", [para("a", BR, "2026. b")]],
    ["a year after a paragraph in an item", "- a\n\n  b\n  2026. c", [ul(li("a", para("b", BR, "2026. c")))]],
    ["a year after a mark left open", "*a\n2026. b", [para(unclosed(Italic_Ast, "*", "a", BR, "2026. b"))]],
    ["a year after a blank line", "a\n\n2026. b", [para("a"), ol_from("2026", li("b"))]],
    ["the next number after an item's paragraph", "1. a\n\n   b\n2. c", [ol(li("a", para("b")), li("c"))]],
    ["a number after an item's text", "- a\n2. b", [ul(li("a")), ol_from("2", li("b"))]],
    ["[X]", "- [X] a", [ul(li(checked, " a"))]],
    ["a ~~~ fence", "~~~js `x` ~\na\n```\n~~~\nb",
        [{...fence("a\n```"), attrs: {[smd.Attr.Lang]: "js `x` ~"}}, para("b")]],
    ["a ``` fence is not closed by ~~~", "```\n~~~\n```", [fence("~~~")]],
    ["a strike at the start of a line", "~~a~~ b", [para(node(Strike, "a"), " b")]],
    ["a last backslash", "a \\", [para("a \\")]],
    ["only a backslash", "\\", [para("\\")]],
    ["a last backslash in bold", "**a \\", [para(unclosed(Strong_Ast, "**", "a \\"))]],
    ["named entities", "&amp; &lt; &gt; &quot; &apos; &copy; &reg; &trade; &hellip; &mdash; &ndash; &laquo; &raquo; &euro; &deg; &times; &rarr; &larr;.",
        [para("& < > \" ' © ® ™ … — – « » € ° × → ←.")]],
    ["a non-breaking space", "a&nbsp;b", [para("a\u00a0b")]],
    ["numbered entities", "&#233; &#x2014; &#X41; &#0; &#xD800; &#x110000; &#1114112;", [para("é — A \ufffd \ufffd \ufffd \ufffd")]],
    ["what is no entity", "AT&T; &inconnue; &copy &#; &#x; &#xg; & &amp", [para("AT&T; &inconnue; &copy &#; &#x; &#xg; & &amp")]],
    ["an entity is text, not Markdown", "&#42;a&#42; &amp;lt; &lt;br&gt;", [para("*a* &lt; <br>")]],
    ["quotes as entities around bold", "&quot;**a**&quot;", [para("\"", node(Strong_Ast, "a"), "\"")]],
    ["no entity in code", "`&amp;`\n\n```\n&amp;\n```", [para(code("&amp;")), fence("&amp;")]],
    ["an entity in an address", "[a](u?b=1&amp;c=2) ![a&amp;b](&#117;) https://e.com/?a&amp;b x",
        [para(link("u?b=1&c=2", "a"), " ", image("u", "a&b"), " ", url("https://e.com/?a&b", "https://e.com/?a&amp;b"), " x")]],
    ["a word right after an ampersand", "a&https://e.com b", [para("a&", url("https://e.com"), " b")]],
]
for (const [title, md, expected] of SMALL_CASES) {
    test_single_write("Small: " + title, md, expected)
    test_chunked_write("Small: " + title, md, expected)
}
for (const md of ["[a](u$x", "[a](\\(x", "<a$x", "[a](\\[x"]) {
    const text = md.replace("\\", "")
    const expected = [para(...("[" === md[0] ? [unclosed(Link, "[", "a]"), text.slice(3)] : [text]))]
    test_single_write("Small: a formula given back at the end: " + md, md, expected)
}
for (const repeat of ["&", "&a", "&#", "&#1", "&amp;", "#", " #", "~", "~~~\n"]) {
    test_time("Small: 20 000 characters of " + JSON.stringify(repeat), "# a" + repeat.repeat(20_000 / repeat.length), 100)
}

t.test("The minified entry exports what smd.js does for a renderer", () => {
    const {Attr, Token} = smd
    assert.equal(min.Attr, Attr)
    assert.equal(min.Token, Token)
    const numbers = Object.entries(smd).filter(([name, value]) => typeof value === "number" &&
        [...Object.values(Token), ...Object.values(Attr)].includes(/** @type {*} */(value)) && name !== "DOCUMENT")
    assert.deepEqual(Object.keys(min).sort(), [
        ...numbers.map(([name]) => name),
        "Attr", "Token", "default_renderer", "parser", "parser_end", "parser_write",
    ].sort())
})

/*
 A bracket ends its link whatever is open in it, and Windows line ends
*/

/** @type {[string, *[]][]} */
const BRACKET_CASES = [
    ["Edit [_app.tsx](a) and [_doc.tsx](b).",
        [para("Edit ", link("a", unclosed(Italic_Und, "_", "app.tsx")), " and ", link("b", unclosed(Italic_Und, "_", "doc.tsx")), ".")]],
    ["[*.css](a), [*.js](b)", [para(link("a", unclosed(Italic_Ast, "*", ".css")), ", ", link("b", unclosed(Italic_Ast, "*", ".js")))]],
    ["[2**31](u) [**kw [a] b](u)", [para(link("u", "2", unclosed(Strong_Ast, "**", "31")), " ", link("u", unclosed(Strong_Ast, "**", "kw ", bracket("a]"), " b")))]],
    ["![_fig 1](u) [![*x](i)](u)", [para(image("u", unclosed(Italic_Und, "_", "fig 1")), " ", link("u", image("i", unclosed(Italic_Ast, "*", "x"))))]],
    ["t[*i] puis [a](u)", [para("t", unclosed(Link, "[", unclosed(Italic_Ast, "*", "i"), "]"), " puis ", link("u", "a"))]],
    /* a link in brackets: the inner one is the link, and none holds another */
    ["Trips [[1](a)] and [see [2](b), [3](c)].",
        [para("Trips ", unclosed(Link, "[", link("a", "1"), "]"), " and ",
            unclosed(Link, "[", "see ", link("b", "2"), ", ", link("c", "3"), "]"), ".")]],
    ["[[1](a)](b) [c](d)", [para(unclosed(Link, "[", link("a", "1"), "]"), "(b) ", link("d", "c"))]],
    ["[**[1](a)**, [t[0]](b)", [para(unclosed(Link, "[", node(Strong_Ast, link("a", "1")), ", ",
        link("b", "t", unclosed(Link, "[", "0]"))))]],
    ["[a](x(y z) [[b]](c) [d[]](e)", [para(unclosed(Link, "[", "a]"), "(x(y z) ", link("c", unclosed(Link, "[", "b]")), " ", link("e", "d[]"))]],
    ["*[a](u)* [*b*](u)", [para(node(Italic_Ast, link("u", "a")), " ", link("u", node(Italic_Ast, "b")))]],
    ["```js\r\nx\r\n\r\ny\r\n```\r\nb\r\n\r\nc\r\nd", [{...fence("x\n\ny"), attrs: {[smd.Attr.Lang]: "js"}}, para("b"), para("c", BR, "d")]],
    ["## a ##\r\n- b\r\n  - c\r\n\r\n|d|\r\n|-:|\r\n", [h2("a "), ul(li("b", ul(li("c")))), aligned("right", [["d"]])]],
]
for (const [md, expected] of BRACKET_CASES) {
    test_single_write("Bracket or CRLF: " + JSON.stringify(md), md, expected)
    test_chunked_write("Bracket or CRLF: " + JSON.stringify(md), md, expected)
}

t.test("Empty cells added to short rows are bounded over the whole input", () => {
    let cells = 0
    const nothing = () => {}
    const parser = smd.parser({data: null, end_token: nothing, add_text: nothing, set_attr: nothing,
        add_token: (_, type) => { cells += Number(type === smd.Token.Table_Cell) }})
    const one = "|".repeat(65) + "\n" + "|\n".repeat(66) + "\n"
    smd.parser_write(parser, one.repeat(400))
    smd.parser_end(parser)
    assert.ok(cells < 400 * 65 + 400 * 66 + 5000, "wrote " + cells + " cells")
})

t.test("The default renderer never counts a row's cells, nor walks a block, again for each token", () => {
    /** @type {*} */ const global = globalThis
    let walks = 0
    class Counted extends Fake_Element {
        get children() { walks += 1; return super.children }
    }
    global.document = {
        /** @param {string} tag */  createElement : (tag)  => new Counted(tag),
        /** @param {string} text */ createTextNode: (text) => new Fake_Text(text),
    }
    const parser = smd.parser(smd.default_renderer(/** @type {*} */(new Counted("div"))))
    smd.parser_write(parser, "|a|\n|:-|\n" + "|".repeat(1000) + "\n\n" + "[a] ".repeat(1000))
    smd.parser_end(parser)
    delete global.document
    assert.ok(walks < 50, walks + " walks")
})

/*
 Under dir="auto" a browser looks for the text's direction again for each node put in, up to the
 first parent with a dir of its own: marks never closed froze a page for 40 seconds at 20 KB.
 And a page can watch what moves: each node moves once, however many marks hold it.
*/
for (const [title, md, own] of /** @type {[string, string, string | null][]} */([
    ["one mark",          "*a " + "`a` ".repeat(200),                       null],
    ["nested marks",      "*a **b ".repeat(14) + "`a` ".repeat(200),        null],
    ["a paragraph's dir", "*a **b ".repeat(14) + "`a` ".repeat(200),        "auto"],
])) {
    t.test("Unclosed marks under dir=auto: " + title, () => {
        /** @type {*} */ const global = globalThis
        let looked = 0, moved = 0
        class Counted extends Fake_Element {
            /** @param {...*} nodes */
            replaceWith(...nodes) {
                /** @type {Fake_Element | null} */ let el = this.parentElement
                while (el && null === el.getAttribute("dir")) el = el.parentElement
                if ("auto" === el?.getAttribute("dir")) looked += nodes.length
                moved += nodes.length
                super.replaceWith(...nodes)
            }
        }
        const root = new Counted("div")
        root.setAttribute("dir", "auto")
        global.document = {
            /** @param {string} tag */
            createElement : (tag)  => {
                const el = new Counted(tag)
                if ("p" === tag && own) el.setAttribute("dir", own)
                return el
            },
            /** @param {string} text */
            createTextNode: (text) => new Fake_Text(text),
        }
        const parser = smd.parser(smd.default_renderer(/** @type {*} */(root)))
        smd.parser_write(parser, md)
        smd.parser_end(parser)
        delete global.document
        const open = own ? "<p dir=\"" + own + "\">" : "<p>"
        assert.equal(root.outerHTML, "<div dir=\"auto\">" + open +
            md.replaceAll("`a`", "<code>a</code>") + "</p></div>")
        assert.ok(looked < 10, "looked " + looked + " times")
        assert.ok(moved < 500, moved + " nodes moved")
    })
}

test_default_renderer("Unclosed marks before spaces that end the text", "**[1] *a\n  ", "<p>**[1] *a</p>")

/**
 Render whole into a fake DOM, with a renderer the caller may change
 @param {string} md
 @param {(renderer: smd.Default_Renderer) => void} change
 @param {typeof Fake_Element} Element
 @returns {string} */
function drawn(md, change, Element = Fake_Element) {
    /** @type {*} */ const global = globalThis
    const root = new Element("div")
    global.document = {
        /** @param {string} tag */  createElement : (tag)  => new Element(tag),
        /** @param {string} text */ createTextNode: (text) => new Fake_Text(text),
    }
    const renderer = smd.default_renderer(/** @type {*} */(root))
    change(renderer)
    const parser = smd.parser(renderer)
    try {
        for (const char of md) smd.parser_write(parser, char)
        smd.parser_end(parser)
    } finally {
        delete global.document
    }
    return root.innerHTML
}

t.test("A mark never closed in a node taken off the page changes nothing else", () => {
    const html = drawn("see ![a " + "`a` ".repeat(200) + "[b\n\nThe rest", renderer => {
        const {add_token} = renderer
        renderer.add_token = (data, type) => {
            add_token(data, type)
            const node = /** @type {*} */(data.nodes[data.index])
            if ("IMG" === node.tagName) node.replaceWith()
        }
    })
    assert.equal(html, "<p>see </p><p>The rest</p>")
})

t.test("A renderer's data made without the list of open marks", () => {
    const html = drawn("*a " + "`a` ".repeat(200) + "b\n\n[c", renderer => {
        const {nodes, index, align, cell} = renderer.data
        renderer.data = {nodes, index, align, cell}
    })
    assert.equal(html, "<p>*a " + "<code>a</code> ".repeat(200) + "b</p><p>[c</p>")
})

t.test("A display block that was not maths is text at once, whatever holds it", () => {
    let left = -1
    drawn("**Total: $$\n1." + "0".repeat(300) + "\n\nThe rest", renderer => {
        const {set_attr} = renderer
        renderer.set_attr = (data, type, value) => {
            const node = data.nodes[data.index]
            set_attr(data, type, value)
            if ("EQUATION-BLOCK" === node.tagName) left = node.childNodes.length
        }
    })
    assert.equal(left, 0)
})

t.test("A bracket that is no link leaves its paragraph's dir alone: a browser walks all it holds", () => {
    let set = 0
    class Counted extends Fake_Element {
        /** @param {string} name @param {string} value */
        setAttribute(name, value) { set += 1; super.setAttribute(name, value) }
    }
    drawn("hello `a` [1] ".repeat(50), () => {}, Counted)
    assert.equal(set, 0, "set " + set + " times")
})

t.test("A bracket that is no link is text at once, in a mark still open", () => {
    /** @type {*} */ const global = globalThis
    const root = new Fake_Element("div")
    global.document = {
        /** @param {string} tag */  createElement : (tag)  => new Fake_Element(tag),
        /** @param {string} text */ createTextNode: (text) => new Fake_Text(text),
    }
    const parser = smd.parser(smd.default_renderer(/** @type {*} */(root)))
    smd.parser_write(parser, "**[1]*")
    delete global.document
    assert.equal(root.innerHTML, "<p><strong>[1]</strong></p>")
})

/*
 A reply that pauses shows every letter it has: only what may still open something is held
*/
for (const [md, shown] of [
    ["Hello", para("Hello")],
    ["Wait. Hello, w\u00f4rld", para("Wait. Hello, w\u00f4rld")],
    ["**bold", para(node(Strong_Ast, "bold"))],
    ["- item 2", ul(li("item 2"))],
    ["## Title", h2("Title")],
    ["\u5b89\u88c5\u3002", para("\u5b89\u88c5\u3002")],
    ["| a", node(smd.Token.Table, node(smd.Token.Table_Row, node(smd.Token.Table_Cell, " a")))],
    ["[link", para(node(Link, "link"))],
    ["a *", para("a ")],
    ["see h", para("see ")],
]) {
    test_steps("Paused: " + JSON.stringify(md), [[/** @type {string} */(md), [shown]]])
}
