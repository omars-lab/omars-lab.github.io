import React, {useMemo, useRef, useState} from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import data from '@site/src/data/ai-tools.json';
import glyphs from './glyphs.json';
import styles from './styles.module.css';

// The AI tools map: <ToolsMap/>
//   the top layer is one column per field, with its skills, MCP servers and apps;
//   the layers under it are boxes, one per kind of tool.
// Pressing a heading or a box shows what is in it. Search looks at every entry.
// All content is in src/data/ai-tools.json; to add a tool, add a row there.
// Bucket icons (glyphs.json) are from Lucide, ISC license. Logos are in static/img/ai-tools.

type Kind = 'skill' | 'mcp' | 'app' | 'tool';
type Tool = {name: string; bucket: string; site: string; line: string; kind?: string; note?: string; noteUrl?: string; icon?: string};
type Bucket = {id: string; name: string; lane: string; what: string; when: string; links: string[]; icon: string};
type Lane = {id: string; name: string; line: string};

const TOOLS = data.tools as Tool[];
const BUCKETS = data.buckets as Bucket[];
const LANES = data.lanes as Lane[];
const BY_ID = new Map(BUCKETS.map((b) => [b.id, b]));

const KINDS: Kind[] = ['skill', 'mcp', 'app', 'tool'];
const FIELD_KINDS: Kind[] = ['skill', 'mcp', 'app'];
const ONE: Record<Kind, string> = {skill: 'skill', mcp: 'MCP server', app: 'app', tool: 'tool'};
const HEADING: Record<Kind, string> = {skill: 'Skills', mcp: 'MCP servers', app: 'Apps', tool: 'Tools'};
const FIELD_LANE = 'skills';

const kindOf = (t: Tool): Kind => (t.kind as Kind) || 'tool';
const total = (k: Kind) => TOOLS.filter((t) => kindOf(t) === k).length;
const plural = (n: number, k: Kind) => `${n} ${ONE[k]}${n === 1 ? '' : 's'}`;

function countText(tools: Tool[]): string {
  const parts = KINDS.map((k) => [k, tools.filter((t) => kindOf(t) === k).length] as const).filter(([, n]) => n > 0);
  return parts.map(([k, n]) => plural(n, k)).join(', ') || '0 tools';
}

/** The buckets a bucket works with, read from both ends of a link. Fields only point down. */
function worksWith(id: string): string[] {
  const back = BUCKETS.filter((b) => b.lane !== FIELD_LANE && b.links.includes(id)).map((b) => b.id);
  return [...new Set([...(BY_ID.get(id)?.links ?? []), ...back])];
}

function matches(t: Tool, q: string): boolean {
  const text = [t.name, t.line, t.note, BY_ID.get(t.bucket)?.name, ONE[kindOf(t)]].join(' ').toLowerCase();
  return text.includes(q);
}

function Glyph({name, className}: {name: string; className?: string}) {
  return (
    <svg
      aria-hidden="true"
      className={clsx(styles.glyph, className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{__html: (glyphs as Record<string, string>)[name]}}
    />
  );
}

/** A tool's logo on a white tile, or its bucket's icon when it has none. */
function Mark({tool, large}: {tool: Tool; large?: boolean}) {
  const base = useBaseUrl('/img/ai-tools/');
  return (
    <span className={clsx(styles.mark, large && styles.markLarge)} aria-hidden="true">
      {tool.icon ? (
        <img src={base + tool.icon} alt="" loading="lazy" />
      ) : (
        <Glyph name={BY_ID.get(tool.bucket)!.icon} />
      )}
    </span>
  );
}

type PickProps = {selected: string | null; query: string; onPick: (id: string) => void};

function FieldColumn({bucket, selected, query, onPick}: PickProps & {bucket: Bucket}) {
  const mine = TOOLS.filter((t) => t.bucket === bucket.id);
  const shown = query ? mine.filter((t) => matches(t, query)) : mine;
  return (
    <div className={styles.column}>
      <button
        type="button"
        className={styles.columnHead}
        aria-pressed={!query && selected === bucket.id}
        onClick={() => onPick(bucket.id)}>
        <span className={styles.name}>
          <Glyph name={bucket.icon} />
          <span>{bucket.name}</span>
        </span>
        <small>{countText(shown)}</small>
      </button>
      {FIELD_KINDS.map((k) => {
        const items = mine.filter((t) => kindOf(t) === k);
        return (
          <div key={k} className={styles.group}>
            <div className={styles.groupName}>{HEADING[k]}</div>
            {items.length === 0 && <div className={styles.none}>None yet</div>}
            {items.map((t) => (
              <a
                key={t.name}
                href={t.site}
                title={t.line}
                className={clsx(styles.item, query && !matches(t, query) && styles.dim)}>
                <Mark tool={t} />
                <span>{t.name}</span>
              </a>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Box({bucket, near, selected, query, onPick}: PickProps & {bucket: Bucket; near: boolean}) {
  const base = useBaseUrl('/img/ai-tools/');
  const mine = TOOLS.filter((t) => t.bucket === bucket.id);
  const shown = query ? mine.filter((t) => matches(t, query)) : mine;
  const logos = [...new Set(mine.map((t) => t.icon).filter(Boolean))].slice(0, 5);
  return (
    <button
      type="button"
      className={clsx(styles.box, near && styles.near, query && shown.length === 0 && styles.dim)}
      aria-pressed={!query && selected === bucket.id}
      onClick={() => onPick(bucket.id)}>
      <span className={styles.name}>
        <Glyph name={bucket.icon} />
        <span>{bucket.name}</span>
      </span>
      <span className={styles.strip} aria-hidden="true">
        {logos.map((icon) => (
          <img key={icon} src={base + icon} alt="" loading="lazy" />
        ))}
      </span>
      <small>{countText(shown)}</small>
    </button>
  );
}

function BucketDetail({bucket, tools, onPick}: {bucket: Bucket; tools: Tool[]; onPick: (id: string) => void}) {
  const near = worksWith(bucket.id);
  return (
    <section className={styles.detail}>
      <h2 className={styles.detailName}>
        <Glyph name={bucket.icon} />
        {bucket.name}
      </h2>
      <p>{bucket.what}</p>
      <p className={styles.soft}>
        Reach for it when: {bucket.when.charAt(0).toLowerCase() + bucket.when.slice(1)}
      </p>
      {near.length > 0 && (
        <div>
          Works with{' '}
          {near.map((id) => (
            <button key={id} type="button" className={styles.linkButton} onClick={() => onPick(id)}>
              {BY_ID.get(id)?.name}
            </button>
          ))}
        </div>
      )}
      {KINDS.map((k) => {
        const items = tools.filter((t) => kindOf(t) === k);
        if (items.length === 0) return null;
        return (
          <React.Fragment key={k}>
            {k !== 'tool' && <h3 className={styles.kindName}>{HEADING[k]}</h3>}
            <ul className={styles.list}>
              {items.map((t) => (
                <li key={t.name}>
                  <Mark tool={t} large />
                  <div>
                    <a href={t.site}>{t.name}</a>
                    <div>{t.line}</div>
                    {t.note && (
                      <span className={styles.note}>
                        {t.note}
                        {t.noteUrl && <> <a href={t.noteUrl} aria-label={`Source for the note on ${t.name}`}>Source</a></>}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </React.Fragment>
        );
      })}
    </section>
  );
}

export default function ToolsMap(): React.ReactElement {
  const [selected, setSelected] = useState<string | null>(BUCKETS.find((b) => b.lane === FIELD_LANE)!.id);
  const [text, setText] = useState('');
  const detail = useRef<HTMLDivElement>(null);
  const query = text.trim().toLowerCase();
  const near = useMemo(() => new Set(selected && !query ? worksWith(selected) : []), [selected, query]);

  function pick(id: string | null) {
    setSelected(id);
    setText('');
    // Bring the answer into view when it is below the fold, or when the press came from inside it.
    const top = detail.current?.getBoundingClientRect().top ?? 0;
    if (id === null || top > window.innerHeight * 0.8 || top < 0) detail.current?.scrollIntoView({block: 'start'});
  }

  const buckets = query || !selected ? BUCKETS : [BY_ID.get(selected)!];
  const results = buckets
    .map((b) => ({b, tools: TOOLS.filter((t) => t.bucket === b.id && (!query || matches(t, query)))}))
    .filter((r) => r.tools.length > 0);

  return (
    <div className={styles.map}>
      <p>
        {plural(total('tool'), 'tool')}, {plural(total('skill'), 'skill')}, {plural(total('mcp'), 'mcp')} and{' '}
        {plural(total('app'), 'app')}, in {BUCKETS.length} groups. Press a group to see what is in it. A dashed box is a
        group it works with.
      </p>
      <div className={styles.bar}>
        <input
          type="search"
          value={text}
          onChange={(ev) => setText(ev.target.value)}
          placeholder="Find a tool or skill"
          aria-label="Find a tool or skill"
        />
        <button type="button" onClick={() => pick(null)}>
          Show everything
        </button>
      </div>
      {LANES.map((lane) => {
        const mine = BUCKETS.filter((b) => b.lane === lane.id);
        const isField = lane.id === FIELD_LANE;
        return (
          <div key={lane.id} className={clsx(styles.lane, styles[`lane_${lane.id}`], !isField && styles.laneBoxes)}>
            <div>
              <h2 className={styles.laneName}>{lane.name}</h2>
              <p className={styles.laneLine}>{lane.line}</p>
            </div>
            {isField ? (
              <div className={styles.columns} tabIndex={0} role="region" aria-label={`${lane.name}, scrolls sideways`}>
                {mine.map((b) => (
                  <FieldColumn key={b.id} bucket={b} selected={selected} query={query} onPick={pick} />
                ))}
              </div>
            ) : (
              <div className={styles.boxes}>
                {mine.map((b) => (
                  <Box key={b.id} bucket={b} near={near.has(b.id)} selected={selected} query={query} onPick={pick} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div ref={detail} className={styles.results} aria-live="polite">
        {results.map((r) => (
          <BucketDetail key={r.b.id} bucket={r.b} tools={r.tools} onPick={pick} />
        ))}
        {results.length === 0 && <p>Nothing matches “{text.trim()}”.</p>}
      </div>
      <p className={styles.foot}>
        Links last checked {data.checked}. Logos belong to their owners and only show which tool is meant.
      </p>
    </div>
  );
}
