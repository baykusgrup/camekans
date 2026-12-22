#!/usr/bin/env python3
"""Parse a mysqldump file into JSON tables (single-line INSERT statements)."""
import json
import os
import re
import sys

INSERT_RE = re.compile(r"^INSERT INTO `([^`]+)`\s*(?:\(([^)]*)\))?\s*VALUES\s*(.*);\s*$")

ESCAPES = {
    "0": "\0",
    "b": "\b",
    "n": "\n",
    "r": "\r",
    "t": "\t",
    "Z": "\x1a",
    "\\": "\\",
    "'": "'",
    '"': '"',
}


def parse_tuples(s):
    """Parse a list of (v1, v2, ...) tuples from the VALUES part."""
    i = 0
    n = len(s)
    rows = []
    while i < n:
        # skip whitespace and commas
        while i < n and s[i] in " \t\r\n,":
            i += 1
        if i >= n:
            break
        if s[i] != "(":
            raise ValueError(f"Expected '(' at {i}: {s[i:i+40]!r}")
        i += 1
        row = []
        while True:
            # parse one value
            while i < n and s[i] in " \t\r\n":
                i += 1
            if i >= n:
                raise ValueError("Unexpected end in tuple")
            ch = s[i]
            if ch == "'":
                i += 1
                buf = []
                while i < n:
                    c = s[i]
                    if c == "\\":
                        i += 1
                        if i >= n:
                            break
                        e = s[i]
                        buf.append(ESCAPES.get(e, e))
                        i += 1
                    elif c == "'":
                        if i + 1 < n and s[i + 1] == "'":
                            buf.append("'")
                            i += 2
                        else:
                            i += 1
                            break
                    else:
                        buf.append(c)
                        i += 1
                row.append("".join(buf))
            elif s.startswith("NULL", i):
                row.append(None)
                i += 4
            else:
                j = i
                while j < n and s[j] not in ",)":
                    j += 1
                raw = s[i:j].strip()
                if raw == "NULL":
                    row.append(None)
                else:
                    try:
                        row.append(int(raw))
                    except ValueError:
                        try:
                            row.append(float(raw))
                        except ValueError:
                            row.append(raw)
                i = j
            # after value: skip whitespace, expect , or )
            while i < n and s[i] in " \t\r\n":
                i += 1
            if i < n and s[i] == ",":
                i += 1
                continue
            if i < n and s[i] == ")":
                i += 1
                break
            raise ValueError(f"Unexpected char after value at {i}: {s[i:i+40]!r}")
        rows.append(row)
        # after tuple: skip whitespace; if comma continue
        while i < n and s[i] in " \t\r\n":
            i += 1
        if i < n and s[i] == ",":
            i += 1
            continue
        if i < n:
            raise ValueError(f"Unexpected char after tuple at {i}: {s[i:i+40]!r}")
    return rows


def main():
    sql_path, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    tables = {}
    with open(sql_path, "r", encoding="utf-8", errors="replace") as f:
        for line in f:
            if not line.startswith("INSERT INTO"):
                continue
            m = INSERT_RE.match(line.rstrip("\n"))
            if not m:
                print("NO MATCH:", line[:120], file=sys.stderr)
                continue
            table = m.group(1)
            cols = None
            if m.group(2):
                cols = [c.strip().strip("`") for c in m.group(2).split(",")]
            rows = parse_tuples(m.group(3))
            if cols is None:
                raise ValueError(f"No column list for {table}")
            dicts = [dict(zip(cols, r)) for r in rows]
            tables.setdefault(table, []).extend(dicts)
    for table, rows in tables.items():
        out = os.path.join(out_dir, table + ".json")
        with open(out, "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False)
        print(f"{table}: {len(rows)} rows -> {out}")


if __name__ == "__main__":
    main()
