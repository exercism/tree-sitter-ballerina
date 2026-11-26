/**
 * tree-sitter-ballerina
 *
 * Minimal "canvas" grammar for the Ballerina Swan Lake language (2022R2).
 *
 * Goal: tokenize a .bal file into a small set of named tokens so a Zed language
 * extension can register a tree-sitter grammar (required by Zed to enable LSP
 * semantic-token rendering). The Ballerina language server is the source of truth
 * for semantics; this grammar just establishes the token stream the editor draws.
 */

module.exports = grammar({
    name: 'ballerina',

    word: $ => $.identifier,

    extras: $ => [
        /\s/,
        $.line_comment,
        $.doc_comment,
    ],

    rules: {
        source_file: $ => repeat($._token),

        _token: $ => choice(
            $.string_literal,
            $.template_literal,
            $.float_literal,
            $.int_literal,
            $.boolean_literal,
            $.keyword,
            $.type_keyword,
            $.self,
            $.quoted_identifier,
            $.identifier,
            $.punctuation,
        ),

        line_comment: $ => token(seq('//', /[^\n]*/)),

        doc_comment: $ => token(seq('#', /[^\n]*/)),

        string_literal: $ => token(seq(
            '"',
            repeat(choice(
                /[^"\\\n]/,
                /\\./,
            )),
            '"',
        )),

        // A backtick template (string, xml, re or raw SQL). Its text is
        // matched immediately, so `//` or `#` inside it is not a comment.
        template_literal: $ => seq(
            '`',
            repeat(choice($.template_text, $.interpolation)),
            token.immediate('`'),
        ),

        template_text: $ => token.immediate(choice(
            /[^`$\\]+/,
            /\\./,
            '$',
        )),

        // An interpolation can contain any tokens, nested templates and
        // balanced braces.
        interpolation: $ => seq(
            token.immediate('${'),
            repeat($._interpolation_item),
            '}',
        ),

        _interpolation_item: $ => choice(
            $.string_literal,
            $.template_literal,
            $.float_literal,
            $.int_literal,
            $.boolean_literal,
            $.keyword,
            $.type_keyword,
            $.self,
            $.quoted_identifier,
            $.identifier,
            alias($._interpolation_punctuation, $.punctuation),
            $.brace_group,
        ),

        brace_group: $ => seq('{', repeat($._interpolation_item), '}'),

        float_literal: $ => token(choice(
            seq(/\d+/, '.', /\d+/, optional(/[eE][+-]?\d+/)),
            seq(/\d+/, /[eE][+-]?\d+/),
        )),

        int_literal: $ => token(/\d+/),

        boolean_literal: $ => choice('true', 'false'),

        self: $ => 'self',

        keyword: $ => choice(
            'abstract', 'annotation', 'as', 'ascending', 'base16', 'base64',
            'break', 'by', 'check', 'checkpanic', 'class', 'client', 'collect',
            'commit', 'configurable', 'conflict', 'const', 'continue',
            'default', 'descending', 'distinct', 'do', 'else', 'enum',
            'equals', 'external', 'fail', 'field', 'final', 'flush', 'foreach',
            'fork', 'from', 'function', 'group', 'if', 'import', 'in', 'is',
            'isolated', 'join', 'key', 'let', 'limit', 'listener', 'lock',
            'match', 'module', 'new', 'null', 'object', 'on', 'order', 'outer',
            'panic', 'parameter', 'private', 'public', 'readonly', 'record',
            'remote', 'resource', 'retry', 'return', 'returns', 'rollback',
            'select', 'service', 'source', 'start', 'table', 'transaction',
            'transactional', 'trap', 'type', 'typeof', 'variable', 'version',
            'wait', 'where', 'while', 'worker', 'xmlns',
        ),

        type_keyword: $ => choice(
            'any', 'anydata', 'boolean', 'byte', 'decimal', 'error', 'float',
            'future', 'handle', 'int', 'json', 'map', 'never', 'stream',
            'string', 'typedesc', 'var', 'xml',
        ),

        identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,

        // A quoted identifier such as 'map or 'limit, which lets a keyword be
        // used as a name. Backslash escapes are allowed in the name.
        quoted_identifier: $ => token(seq('\'', repeat1(choice(/[a-zA-Z0-9_]/, /\\./)))),

        _interpolation_punctuation: $ => choice(
            '=>', '->', '...', '..', '::',
            '===', '!==', '==', '!=', '<=', '>=',
            '<<', '>>>', '>>', '&&', '||',
            '+=', '-=', '*=', '/=',
            '(', ')', '[', ']',
            ';', ',', '.', ':', '=',
            '+', '-', '*', '/', '%',
            '&', '|', '^', '~', '!',
            '<', '>', '?', '@',
        ),

        punctuation: $ => choice(
            '{|', '|}',
            '=>', '->', '...', '..', '::',
            '===', '!==', '==', '!=', '<=', '>=',
            '<<', '>>>', '>>', '&&', '||',
            '+=', '-=', '*=', '/=',
            '{', '}', '(', ')', '[', ']',
            ';', ',', '.', ':', '=',
            '+', '-', '*', '/', '%',
            '&', '|', '^', '~', '!',
            '<', '>', '?', '@',
        ),
    },
});
