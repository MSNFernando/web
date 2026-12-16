export const FolderViewModeConstants = {
  // FIXME: we have a few places where we still match against hardcoded names, get rid of that and this constants
  name: {
    table: 'resource-table',
    tiles: 'resource-tiles'
  },
  // on phones (below the sm breakpoint) a list is easier to scan than tiles; a mode the user picked still wins
  get defaultModeName(): 'resource-table' | 'resource-tiles' {
    return typeof window !== 'undefined' && window.matchMedia?.('(max-width: 639px)')?.matches
      ? 'resource-table'
      : 'resource-tiles'
  },
  queryName: 'view-mode',
  tilesSizeDefault: 2,
  tilesSizeMax: 6,
  tilesSizeQueryName: 'tiles-size'
} as const
