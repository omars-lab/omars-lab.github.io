#!/usr/bin/env python3
"""check-journey.py: flag lines in a post's "## The journey" section that give an answer away.

The journey tells the questions and what was done, never the results. This flags numbers with
units (s, GB, tok/s, %, x), score-like "N of M", and result words (faster, slower, better, won...).
Dates and counts of things done ("four short texts", "two or three times") are allowed.

  check-journey.py <post.md>     exit 0 clean, 1 flagged, 2 no journey section
  check-journey.py --test
"""
import re, sys

UNITS = re.compile(r"\b\d+(?:[.,]\d+)?\s*(?:s|sec|seconds?|ms|minutes?|GB|GiB|MB|tok/s|tokens/s|tokens per second|%|x|×)(?![a-z])", re.I)
SCORE = re.compile(r"\b\d+(?:\.\d+)?\s+(?:of|out of)\s+\d+\b", re.I)
WORDS = re.compile(r"\b(faster|slower|quicker|better|worse|best|worst|won|wins|beat|beats|lost|doubled|halved|twice as|half the|fastest|slowest)\b", re.I)
# A claim someone else made is a trigger, not our result: "a benchmark saying ... twice as fast".
REPORTED = re.compile(r"\b(saying|said|says|claimed|claims|reported|reports)\b", re.I)


def section(text):
    m = re.search(r"^## The journey\s*$(.*?)(?=^## |\Z)", text, re.M | re.S)
    return m.group(1) if m else None


def sentences(body):
    """Sentences of the section, joined across line breaks, so a reported claim or a question that
    wraps onto the next line is read whole."""
    text = " ".join(l.strip() for l in body.splitlines() if l.strip())
    return [x.strip() for x in re.split(r"(?<=[.?!])\s+", text) if x.strip()]


def flags(body):
    out = []
    for n, sent in enumerate(sentences(body), 1):
        hits = UNITS.findall(sent) + SCORE.findall(sent)
        # A question, or a claim someone else made, is a trigger, not our result.
        asking = sent.endswith("?") or re.search(r"\b(whether|asked|wondered)\b", sent, re.I)
        if not (asking or REPORTED.search(sent)):
            hits += WORDS.findall(sent)
        if hits:
            out.append((n, sent, hits))
    return out


def selftest():
    assert flags("It read the prompt in 19 s.") and flags("found 31 of 34 facts") and flags("it was faster")
    assert not flags("I wrote four short texts and ran each two or three times.")
    assert not flags("Qwen4 came out on December 3.")
    assert not flags("I found a benchmark saying oMLX reads long prompts twice as fast.")
    assert not flags("I asked whether Qwen4 is actually better\nat the work I give it.")
    assert flags("The new server was\nfaster than the old one.")
    assert section("# t\n## The journey\nabc\n## Next\nx") .strip() == "abc"
    print("ok: 7 self-tests passed")


def main():
    if sys.argv[1:] == ["--test"]:
        return selftest()
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    body = section(open(sys.argv[1], encoding="utf-8").read())
    if body is None:
        print("check-journey: no '## The journey' section", file=sys.stderr)
        sys.exit(2)
    f = flags(body)
    for n, line, hits in f:
        print(f"journey sentence {n}: {hits} :: {line[:140]}")
    print(f"check-journey: {'clean' if not f else f'{len(f)} line(s) give a result away'}")
    sys.exit(1 if f else 0)


if __name__ == "__main__":
    main()
