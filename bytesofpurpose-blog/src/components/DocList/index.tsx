import React from 'react';
import Link from '@docusaurus/Link';
import {
  useCurrentSidebarSiblings,
  filterDocCardListItems,
  useDocById,
} from '@docusaurus/plugin-content-docs/client';

// The pages of the current folder as a plain list: each title as a link, then its
// front-matter description in full. Built from the sidebar, the same way the stock
// <DocCardList /> is, so it follows sidebar_position and a new page shows up by
// itself; drafts are left out of a production build because the sidebar leaves them
// out. A list, not cards, because the cards cut every title and description to one
// line. First used on the Claude Code techniques index, which was kept by hand and
// drifted (41 entries for 45 pages, TP19 in the social hub's plan).

type SidebarItem = ReturnType<typeof useCurrentSidebarSiblings>[number];

function DocListItem({item}: {item: SidebarItem}): React.JSX.Element | null {
  const docId = item.type === 'link' ? item.docId : undefined;
  const doc = useDocById(docId ?? undefined);
  if (item.type !== 'link') return null;
  const description = item.description ?? doc?.description;
  return (
    <li>
      <strong>
        <Link href={item.href}>{item.label}</Link>
      </strong>
      {description ? <>: {description}</> : null}
    </li>
  );
}

export default function DocList(): React.JSX.Element {
  const items = filterDocCardListItems(useCurrentSidebarSiblings());
  return (
    <ul>
      {items.map((item, index) => (
        <DocListItem key={index} item={item} />
      ))}
    </ul>
  );
}
