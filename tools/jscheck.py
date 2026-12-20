"""Checks the build runs over the game's JavaScript (tools/build.py imports this; nothing here changes a file).

line_comments(src)      every // comment that comes after code on the same line: (line number, the code before it, the comment)
looks_like_code(text)   whether a comment's text reads like statements rather than words (the code it swallowed)
top_keys(src, name)     the keys of an object literal `const <name> = { ... }` in the engine (SFX, SEC, BEDS, DAMP)
string_calls(src, fns)  every call fn('literal', ...) for the named functions: (line number, fn, literal); None for a non-literal first argument
top_names(src)          the names a script declares at its top level (const, let, var, function, class), for clashes

Our files are written one statement (or several) to a line, with a // note at the end. A note typed into the middle of a line
turns the rest of that line into a comment without any error, and it has eaten code twice. So: a // comment after code
whose text looks like code fails the build.
"""
import re

_RX_BEFORE = set('(,=:[!&|?{};+-*%<>~^')
_RX_WORDS = {'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await'}


def _scan(src):
    """Walks the source once, as JavaScript, and yields (line number, the code before the comment, the comment) for every // comment.
    Strings, template literals (with ${} inside them, over several lines), regex literals and /* */ comments are stepped over."""
    i, n, line, code = 0, len(src), 1, []
    stack = []  # template literal nesting: each entry is the brace depth inside its ${ }
    last = ''   # the last significant character or word of code, to tell a regex from a division
    while i < n:
        c = src[i]
        if c == '\n':
            line += 1; code = []; i += 1; continue
        if stack and stack[-1] is None:  # inside a template literal's text
            if c == '\\': i += 2; continue
            if c == '`': stack.pop(); last = '`'; i += 1; continue
            if src.startswith('${', i): stack[-1] = 0; i += 2; last = '{'; continue
            i += 1; continue
        if src.startswith('//', i):
            j = src.find('\n', i); j = n if j < 0 else j
            yield line, ''.join(code), src[i + 2:j]
            i = j; continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2); j = n if j < 0 else j + 2
            line += src.count('\n', i, j); i = j; continue
        if c in '\'"':
            j = i + 1
            while j < n and src[j] != c and src[j] != '\n':
                j += 2 if src[j] == '\\' else 1
            code.append(src[i:j + 1]); i = j + 1; last = c; continue
        if c == '`':
            stack.append(None); i += 1; continue
        if c == '/' and (last == '' or last in _RX_BEFORE or last in _RX_WORDS):  # a regex literal
            j, cls = i + 1, False
            while j < n and src[j] != '\n':
                if src[j] == '\\': j += 2; continue
                if src[j] == '[': cls = True
                elif src[j] == ']': cls = False
                elif src[j] == '/' and not cls: break
                j += 1
            j += 1
            while j < n and (src[j].isalnum()): j += 1
            code.append(src[i:j]); i = j; last = 'x'; continue
        if stack and c == '{': stack[-1] += 1
        if stack and c == '}':
            if stack[-1] == 0: stack[-1] = None; i += 1; continue  # back into the template's text
            stack[-1] -= 1
        if c.isalnum() or c in '_$':
            m = re.match(r'[\w$]+', src[i:i + 64]); w = m.group(0)
            code.append(w); last = w if w in _RX_WORDS else 'x'; i += len(w); continue
        code.append(c)
        if not c.isspace(): last = c
        i += 1


def line_comments(src, html=False):
    """The // comments that follow code on their line. html: only the first <script> ... </script> of a page is JavaScript."""
    off = 0
    if html:
        a = src.find('<script>'); b = src.find('</script>', a)
        off = src.count('\n', 0, a); src = '\n' * 0 + src[a + len('<script>'):b]
    for ln, code, com in _scan(src):
        if code.strip():
            yield ln + off, code, com


# what statements look like (and prose doesn't): a call ended with ;, a declaration, a control statement with its body, an assignment ended with ;,
# a line that ends the way code does
_CODE = [re.compile(p) for p in (
    r'[\w$\]]\([^()]*(\([^()]*\)[^()]*)*\)\s*;',            # f(a, b);  (the name right against its bracket: prose puts a space there)
    r'\b(const|let|var)\s+[\w$\[{][^=]*=[^=>]',               # const x = ...
    r'\b(if|while|for)\s*\(.*\)\s*[\w${]',                    # if (x) y / for (...) {
    r'\breturn\b[^.]*;',                                       # return x;
    r'[A-Za-z_$][\w$]*(\.[\w$]+|\[[^\]]*\])*\s*([-+*/|&]|\|\||&&|\?\?)?=\s*[^=\s>][^;]*;',  # a.b = c;  x += 1;
    r'[;)\]]\s*\}+\s*[;)]*\s*$',                               # ...; }   ...) })
    r'\}\s*(else|catch|finally)\b',                            # } else
    r'=>\s*\{',                                                # => {
)]


def looks_like_code(text):
    t = text.strip()
    if not t: return False
    return any(p.search(t) for p in _CODE)


def _skip_ws_comments(src, i):
    n = len(src)
    while i < n:
        if src[i].isspace(): i += 1
        elif src.startswith('//', i): i = src.find('\n', i); i = n if i < 0 else i
        elif src.startswith('/*', i): i = src.find('*/', i) + 2
        else: break
    return i


def top_keys(src, name):
    """The top-level keys of `const <name> = { ... }` (or `let`/`var`), plus any `<name>.key = ...` assignments at the start of a line."""
    m = re.search(r'^(?:const|let|var)\s+' + re.escape(name) + r'\s*=\s*\{', src, re.M)
    if not m: raise ValueError(f'no object literal {name} in the engine')
    i, depth, keys, n = m.end(), 1, set(), len(src)
    expect_key = True
    while i < n and depth:
        c = src[i]
        if src.startswith('//', i) or src.startswith('/*', i): i = _skip_ws_comments(src, i); continue
        if c in '\'"`':
            j = i + 1
            while j < n and src[j] != c: j += 2 if src[j] == '\\' else 1
            if depth == 1 and expect_key and c != '`' and re.match(r'\s*:', src[j + 1:j + 8]): keys.add(src[i + 1:j])
            i = j + 1; expect_key = False; continue
        if c in '{[(': depth += 1; i += 1; expect_key = False; continue
        if c in '}])': depth -= 1; i += 1; continue
        if c == ',' and depth == 1: expect_key = True; i += 1; continue
        if depth == 1 and expect_key and (c.isalpha() or c in '_$'):
            k = re.match(r'[\w$]+\s*:', src[i:])
            if k: keys.add(k.group(0)[:-1].strip()); i += k.end(); expect_key = False; continue
        if not c.isspace(): expect_key = False if depth == 1 and c not in ',' else expect_key
        i += 1
    keys |= set(re.findall(r'^' + re.escape(name) + r'\.([\w$]+)\s*=', src, re.M))
    return keys


def string_calls(src, fns):
    """fn('name', ...) / fn("name") / fn(null) for each fn in fns, outside comments. yields (line, fn, first argument as a string, or None if it isn't a literal)."""
    pat = re.compile(r'(?<![\w$.])(' + '|'.join(map(re.escape, fns)) + r')\s*\(\s*(?:([\'"])([^\'"\n]*)\2|(null)\b|([^,)\s]+))')
    clean = _strip_comments(src)  # (a note that names a call isn't a call)
    for m in pat.finditer(clean):
        ln = clean.count('\n', 0, m.start()) + 1
        if m.group(4): continue  # MUSIC(null)
        yield ln, m.group(1), m.group(3) if m.group(2) else None


def _strip_comments(src):
    """The source with every comment replaced by spaces (newlines kept), strings left alone."""
    o, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c in '\'"`':
            j = i + 1
            while j < n and src[j] != c: j += 2 if src[j] == '\\' else 1
            o.append(src[i:j + 1]); i = j + 1; continue
        if src.startswith('//', i):
            j = src.find('\n', i); j = n if j < 0 else j; o.append(' ' * (j - i)); i = j; continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2); j = n if j < 0 else j + 2; o.append(re.sub(r'[^\n]', ' ', src[i:j])); i = j; continue
        o.append(c); i += 1
    return ''.join(o)


def top_names(src):
    """Names declared at the top level of a script: const/let/var (several to a line, and destructured), function, class."""
    clean = _strip_comments(src); names, depth, i, n = set(), 0, 0, len(clean)
    while i < n:
        c = clean[i]
        if c in '\'"`':
            j = i + 1
            while j < n and clean[j] != c: j += 2 if clean[j] == '\\' else 1
            i = j + 1; continue
        if c in '{([': depth += 1
        elif c in '})]': depth -= 1
        elif depth == 0 and (c.isalpha() or c == '_') and (i == 0 or not (clean[i - 1].isalnum() or clean[i - 1] in '_$.')):
            m = re.match(r'(?:async\s+)?(function\*?|class)\s+([\w$]+)|(const|let|var)\s+', clean[i:i + 200])
            if m and m.group(2): names.add(m.group(2)); i += m.end(); continue
            if m:  # a declaration list: walk it at its own depth, taking each name before an = (or every name in a { } / [ ] pattern)
                j, d, want = i + m.end(), 0, True
                while j < n:
                    ch = clean[j]
                    if ch in '\'"`':
                        k = j + 1
                        while k < n and clean[k] != ch: k += 2 if clean[k] == '\\' else 1
                        j = k + 1; continue
                    if ch in '{([':
                        if want and d == 0 and ch in '{[':  # a destructuring pattern
                            k, dd = j, 0
                            while k < n:
                                dd += clean[k] in '{[' ; dd -= clean[k] in '}]'
                                k += 1
                                if not dd: break
                            for nm in re.findall(r'([\w$]+)\s*(?=[,}\]]|=[^>])', clean[j:k]): names.add(nm)
                            j = k; want = False; continue
                        d += 1
                    elif ch in '})]':
                        if d == 0: break
                        d -= 1
                    elif d == 0 and ch == ';': break
                    elif d == 0 and ch == '\n' and not want: break
                    elif d == 0 and ch == ',': want = True
                    elif want and (ch.isalpha() or ch in '_$'):
                        w = re.match(r'[\w$]+', clean[j:]).group(0); names.add(w); j += len(w); want = False; continue
                    j += 1
                i = j; continue
            w = re.match(r'[\w$]+', clean[i:]).group(0); i += len(w); continue
        i += 1
    return names


if __name__ == '__main__':  # python3 tools/jscheck.py <files...>: the mid-line // check on any JavaScript (check.sh runs it over tools/*.js too)
    import sys
    bad = 0
    for f in sys.argv[1:]:
        src = open(f, encoding='utf-8').read()
        for ln, _code, com in line_comments(src, f.endswith('.html')):
            if looks_like_code(com):
                bad += 1
                print(f'{f}:{ln}: a // note in the middle of the line has swallowed code: //{com[:90]}')
    print(f'{bad} swallowed line(s) in {len(sys.argv) - 1} files' if bad else f'{len(sys.argv) - 1} files, no code behind a mid-line //')
    sys.exit(1 if bad else 0)
