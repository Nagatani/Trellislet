// src/components から `npm run generate` で生成。直接編集しない。
import { createContext, useContext, type ComponentType, type ReactNode, type SVGProps } from 'react';

export type IconProps = SVGProps<SVGSVGElement>;

/** 部品が内部で使うアイコンの名前。 */
export type IconName =
  | 'check'
  | 'minus'
  | 'plus'
  | 'close'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-up'
  | 'arrow-down'
  | 'sort'
  | 'search'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'menu'
  | 'sun'
  | 'moon'
  | 'copy'
  | 'download'
  | 'settings'
  | 'trash'
  | 'grid'
  | 'bell'
  | 'user'
  | 'calendar'
  | 'clock'
  | 'external-link'
  | 'file'
  | 'folder'
  | 'inbox'
  | 'more'
  | 'reset'
  | 'trend-down'
  | 'trend-up'
  | 'upload';

/** アイコンの差し替え。省いた名前は標準のアイコンのままになる。 */
export type IconSet = Partial<Record<IconName, ComponentType<IconProps>>>;

/** 値を入れるのは IconSetProvider。 */
export const IconSetContext = createContext<IconSet>({});

/** 24×24 の線画アイコン。寸法は文字サイズに追従し、色は currentColor。 */
function icon(name: IconName, children: ReactNode) {
  return function Icon(props: IconProps) {
    const Custom = useContext(IconSetContext)[name];
    if (Custom) return <Custom width="1em" height="1em" aria-hidden="true" focusable="false" {...props} />;
    return (
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        {children}
      </svg>
    );
  };
}

export const CheckIcon = icon('check', <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const MinusIcon = icon('minus', <path d="M6 12h12" />);
export const PlusIcon = icon('plus', <path d="M12 5v14M5 12h14" />);
export const CloseIcon = icon('close', <path d="M6 6l12 12M18 6 6 18" />);
export const ChevronDownIcon = icon('chevron-down', <path d="m6 9 6 6 6-6" />);
export const ChevronLeftIcon = icon('chevron-left', <path d="m15 6-6 6 6 6" />);
export const ChevronRightIcon = icon('chevron-right', <path d="m9 6 6 6-6 6" />);
export const ArrowUpIcon = icon('arrow-up', <path d="M12 19V5M6 11l6-6 6 6" />);
export const ArrowDownIcon = icon('arrow-down', <path d="M12 5v14M6 13l6 6 6-6" />);
export const SortIcon = icon('sort', <path d="m8 10 4-4 4 4M8 14l4 4 4-4" />);
export const SearchIcon = icon('search', <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </>,
);
export const InfoIcon = icon('info', <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5M12 7.5v.01" />
  </>,
);
export const SuccessIcon = icon('success', <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.8 2.8L16 9.5" />
  </>,
);
export const WarningIcon = icon('warning', <path d="M12 4 2.8 20h18.4L12 4ZM12 10v4.5M12 17.2v.01" />);
export const DangerIcon = icon('danger', <>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </>,
);
export const MenuIcon = icon('menu', <path d="M4 7h16M4 12h16M4 17h16" />);
export const SunIcon = icon('sun', <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </>,
);
export const MoonIcon = icon('moon', <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />);
export const CopyIcon = icon('copy', <>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2" />
    <path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" />
  </>,
);
export const DownloadIcon = icon('download', <path d="M12 4v11M7 10.5l5 5 5-5M4.5 20h15" />);
export const SettingsIcon = icon('settings', <>
    <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <circle cx="16" cy="7" r="2.5" />
    <circle cx="8" cy="17" r="2.5" />
  </>,
);
export const TrashIcon = icon('trash', <path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />);
export const GridIcon = icon('grid', <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />);
export const BellIcon = icon('bell', <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4" />);
export const UserIcon = icon('user', <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </>,
);

export const CalendarIcon = icon('calendar', <path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V8M15.5 3.5V8" />);
export const ClockIcon = icon(
  'clock',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </>,
);
export const ExternalLinkIcon = icon('external-link', <path d="M11 5H5v14h14v-6M14 4h6v6M20 4l-9 9" />);
export const FileIcon = icon('file', <path d="M13 3H6v18h12V8l-5-5ZM13 3v5h5" />);
export const FolderIcon = icon('folder', <path d="M3.5 5.5h6l2 2.5h9v11h-17z" />);
export const InboxIcon = icon('inbox', <path d="M6.5 5h11L21 13v6H3v-6L6.5 5ZM3 13h5l1.5 2.5h5L16 13h5" />);
export const MoreIcon = icon('more', <path strokeWidth="3" d="M5.5 12h.01M12 12h.01M18.5 12h.01" />);
export const ResetIcon = icon('reset', <path d="M4 4v5h5M4.5 9A8.2 8.2 0 1 1 4 13.5" />);
export const TrendDownIcon = icon('trend-down', <path d="m3.5 7 6 6 4-4 7 8M20.5 11.5V17H15" />);
export const TrendUpIcon = icon('trend-up', <path d="m3.5 17 6-6 4 4 7-8M20.5 12.5V7H15" />);
export const UploadIcon = icon('upload', <path d="M12 15V4M7 8.5l5-5 5 5M4.5 20h15" />);

/** 回転も SVG 自身が持つので、CSS なしで動く。 */
export function SpinnerIcon(props: IconProps) {
  return (
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 12 12"
          to="360 12 12"
          dur="0.8s"
          repeatCount="indefinite"
        />
      </path>
    </svg>
  );
}
