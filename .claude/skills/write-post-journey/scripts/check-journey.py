#!/usr/bin/env python3
"""check-journey.py: check a post's "## The journey" section.

The journey is the story behind the post's appendix: each step says what was asked, what was done
and the key observation, in words, linked to the section that shows it. This flags:
  - numbers with units or scores (s, GB, tok/s, %, x, "31 of 34"): they belong in the tables;
  - a paragraph with no link to a section of the post (#anchor).
Dates and counts of things done ("four short texts", "6 bits") are allowed.

  check-journey.py <post.md>     exit 0 clean, 1 flagged, 2 no journey section
  check-journey.py --test
"""
import re, sys

UNITS = re.compile(r"\b\d+(?:[.,]\d+)?\s*(?:s|sec|seconds?|ms|minutes?|GB|GiB|MB|tok/s|tokens/s|tokens per second|%|x|×)(?![a-z])", re.I)
SCORE = re.compile(r"\b\d+(?:\.\d+)?\s+(?:of|out of)\s+\d+\b", re.I)
LINK = re.compile(r"\]\(#[^)]+\)")


def section(text):
    m = re.search(r"^## The journey\s*$(.*?)(?=^## |\Z)", text, re.M | re.S)
    return m.group(1) if m else None


def paragraphs(body):
    return [" ".join(l.strip() for l in p.splitlines()) for p in re.split(r"\n\s*\n", body) if p.strip()]


def flags(body):
    out = []
    for n, para in enumerate(paragraphs(body), 1):
        hits = UNITS.findall(para) + SCORE.findall(para)
        if hits:
            out.append((n, f"numbers belong in the tables: {hits}", para))
        if not LINK.search(para):
            out.append((n, "no link to the section that shows it", para))
    return out


def selftest():
    assert flags("It read the prompt in 19 s ([x](#a)).") and flags("found 31 of 34 facts ([x](#a))")
    assert flags("It wrote at half the speed.")  # no link
    assert not flags("I wrote four short texts. **It wrote at half the speed** ([B](#the-experiments)).")
    assert not flags("Qwen4 came out on December 3, and I tried 6 bits ([q](#q)).")
    assert len(paragraphs("a\nb\n\nc")) == 2
    assert section("# t\n## The journey\nabc\n## Next\nx").strip() == "abc"
    print("ok: 6 self-tests passed")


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
    for n, why, para in f:
        print(f"journey paragraph {n}: {why} :: {para[:120]}")
    print(f"check-journey: {'clean' if not f else f'{len(f)} problem(s)'}")
    sys.exit(1 if f else 0)


if __name__ == "__main__":
    main()
