#!/usr/bin/env python3
"""Convert a MindNode bundle into Mermaid mindmap text for the <MindMap> component.

The reading is done by the shared reader, read_mindnode.py in the note-manager
plugin (skill import-mindmaps). It knows the folder, zipped and version 6
layouts, and stops on a field it does not know. This script only writes the
text, on stdout and nothing else, so it fits in a pipeline (see the
import-mindnode skill). It finds the reader where Claude Code installed the
plugin, or in the folder that MINDNODE_READER_DIR names.

  - one top-level node  -> it becomes the mermaid `root((...))`
  - many top-level nodes -> we synthesize a root (the bundle name, or
    --root-label) and hang the top-level nodes under it, left to right
  - a node with a web link -> `[Text](url)`, which <MindMap> makes clickable
  - cross-connections    -> trailing `%% cross-connection:` comments
  - notes, tasks and pictures have no place in a mind map: stderr says how many
    were not written

Usage:
    python3 scripts/convert-mindnode.py <path/to/Bundle.mindnode> [--root-label "..."]
"""

import argparse
import json
import os
import re
import sys


def shared_reader():
    """The note-manager plugin's read_mindnode module, or an error that names the fix."""
    folder = os.environ.get("MINDNODE_READER_DIR")
    if not folder:
        config = os.path.join(os.environ.get("CLAUDE_CONFIG_DIR") or os.path.expanduser("~/.claude"), "plugins")

        def saved(name):
            try:
                with open(os.path.join(config, name), encoding="utf-8") as fh:
                    return json.load(fh)
            except (OSError, ValueError):
                return {}

        # Where the plugin is installed, then a marketplace that is a folder on this machine.
        homes = [x["installPath"] for k, v in saved("installed_plugins.json").get("plugins", {}).items()
                 if k.startswith("note-manager@") for x in v]
        homes += [os.path.join(m.get("installLocation", ""), "plugins", "note-manager")
                  for m in saved("known_marketplaces.json").values()]
        for home in homes:
            path = os.path.join(home, "skills", "import-mindmaps", "scripts")
            if os.path.isfile(os.path.join(path, "read_mindnode.py")):
                folder = path
                break
    if not folder or not os.path.isfile(os.path.join(folder, "read_mindnode.py")):
        raise SystemExit(
            "error: the shared MindNode reader is missing. Run "
            "`claude plugin update note-manager@oeid-claude-plugins` (2.25.0 or "
            "later), or set MINDNODE_READER_DIR to the folder that holds read_mindnode.py."
        )
    sys.path.insert(0, folder)
    import read_mindnode

    return read_mindnode


def sanitize_label(text):
    """Make a label safe to sit inside a mermaid mindmap node.

    Mermaid treats `()[]{}` as shape delimiters and newlines as node breaks, so
    we neutralize them. We keep it readable rather than escaped: parentheses and
    brackets become their unicode fullwidth-ish look-alikes only when they would
    break parsing; here we simply swap to spaced/soft variants and collapse
    whitespace. The <MindMap> component parser applies the same normalization,
    so what renders on mermaid.live and in the component agree.
    """
    if not text:
        return ""
    # collapse any internal whitespace (titles may contain hard newlines)
    text = re.sub(r"\s+", " ", text).strip()
    # neutralize mermaid shape delimiters so a label never opens/closes a shape
    replacements = {
        "(": "（",  # fullwidth left paren
        ")": "）",  # fullwidth right paren
        "[": "［",  # fullwidth left bracket
        "]": "］",  # fullwidth right bracket
        "{": "｛",  # fullwidth left brace
        "}": "｝",  # fullwidth right brace
    }
    return "".join(replacements.get(ch, ch) for ch in text)


def web_links(node):
    return [x["url"] for x in node["links"] if x["url"].startswith(("http://", "https://"))]


def node_text(node):
    label = sanitize_label(node["text"]) or "(untitled)"
    web = web_links(node)
    if not web:
        return label
    url = web[0].replace(" ", "%20").replace("(", "%28").replace(")", "%29")
    return f"[{label}]({url})"


def build_mermaid(inv, root_label):
    kids = {}
    for n in inv["nodes"]:
        kids.setdefault(n["parent"], []).append(n)
    tops = kids.get(None, [])
    out = ["mindmap"]

    def emit(nodes, depth):
        for n in nodes:
            out.append("  " * depth + node_text(n))
            emit(kids.get(n["id"], []), depth + 1)

    if len(tops) == 1:
        out.append("  root((" + sanitize_label(tops[0]["text"]) + "))")
        emit(kids.get(tops[0]["id"], []), 2)
    else:
        out.append("  root((" + sanitize_label(root_label) + "))")
        emit(tops, 2)

    text = {n["id"]: re.sub(r"\s+", " ", n["text"]).strip() for n in inv["nodes"]}
    if inv["arrows"]:
        out.append("")
    for a in inv["arrows"]:
        start, end = text.get(a["from"], "?"), text.get(a["to"], "?")
        if a["head"] == "<-":
            start, end = end, start
        line = {"<->": "<-->", "--": "---"}.get(a["head"], "-->")
        label = re.sub(r"\s+", " ", a["label"]).strip()
        out.append(f"%% cross-connection: {start} {line}" + (f"|{label}|" if label else "") + f" {end}")
    return "\n".join(out) + "\n"


def not_written(inv):
    """What the map holds and a mind map cannot show, for stderr."""
    nodes = inv["nodes"]
    counts = {
        "notes": sum(bool(n["note"]) for n in nodes),
        "tasks": sum(bool(n["task"]) for n in nodes),
        "pictures": sum(bool(n["picture"]) for n in nodes),
        "extra or non-web links": sum(len(n["links"]) - bool(web_links(n)) for n in nodes),
        "links on an arrow": sum(len(a["links"]) for a in inv["arrows"]),
    }
    return ", ".join(f"{v} {k}" for k, v in counts.items() if v)


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Convert a MindNode bundle to Mermaid mindmap text (stdout)."
    )
    parser.add_argument("bundle", help="path to a .mindnode bundle or file")
    parser.add_argument(
        "--root-label",
        default=None,
        help="root node label when the document has multiple top-level nodes "
        "(defaults to the bundle name)",
    )
    args = parser.parse_args(argv)

    reader = shared_reader()
    try:
        inv = reader.read(args.bundle)
    except (reader.UnknownFormat, OSError) as err:
        raise SystemExit(f"error: {err}")
    sys.stdout.write(build_mermaid(inv, args.root_label or inv["name"]))
    left = not_written(inv)
    if left:
        print(f"not written, because a mind map cannot show them: {left}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
