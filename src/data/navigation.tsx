import { BacklogIcon, BoardIcon, HeaderNavItem } from '../components';

export const HEADER_NAV_ITEMS: HeaderNavItem[] = [
  { to: '/projects', label: 'Board', icon: <BoardIcon /> },
  { to: '/projects', label: 'Projects', icon: <BacklogIcon /> },
];
