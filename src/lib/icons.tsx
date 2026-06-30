import type { ReactNode } from "react";
import type { IconName } from "../types";

function Svg({ children, solid, className }: { children: ReactNode; solid?: boolean; className?: string }) {
  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={solid ? "currentColor" : "none"}
      stroke={solid ? "none" : "currentColor"}
      strokeWidth={solid ? undefined : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function Icon({ name, className }: { name: IconName | "menu" | "close"; className?: string }) {
  switch (name) {
    case "github":
      return (
        <Svg solid className={className}>
          <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.05-.02-2.06-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.24-3.23-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.23 1.92 1.23 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.81 1.1.81 2.22 0 1.61-.01 2.9-.01 3.29 0 .32.22.7.83.58A12 12 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
        </Svg>
      );
    case "linkedin":
      return (
        <Svg solid className={className}>
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
        </Svg>
      );
    case "email":
      return (
        <Svg className={className}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </Svg>
      );
    case "external":
      return (
        <Svg className={className}>
          <path d="M7 17 17 7M9 7h8v8" />
        </Svg>
      );
    case "location":
      return (
        <Svg className={className}>
          <path d="M12 21s-7-5.4-7-11a7 7 0 1 1 14 0c0 5.6-7 11-7 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </Svg>
      );
    case "phone":
      return (
        <Svg solid className={className}>
          <path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.5-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.1 2.2Z" />
        </Svg>
      );
    case "sun":
      return (
        <Svg className={className}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </Svg>
      );
    case "moon":
      return (
        <Svg className={className}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </Svg>
      );
    case "arrowUp":
      return (
        <Svg className={className}>
          <path d="M12 19V5M6 11l6-6 6 6" />
        </Svg>
      );
    case "doc":
      return (
        <Svg className={className}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
          <path d="M14 3v5h5M9 13h6M9 17h6" />
        </Svg>
      );
    case "menu":
      return (
        <Svg className={className}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </Svg>
      );
    case "close":
      return (
        <Svg className={className}>
          <path d="M6 6l12 12M18 6 6 18" />
        </Svg>
      );
    case "orcid":
      return (
        <Svg solid className={className}>
          <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24ZM8.06 18.06H6.5V8.86h1.56v9.2ZM7.28 7.3a.97.97 0 1 1 0-1.94.97.97 0 0 1 0 1.94Zm10.22 7.94c-.66.66-1.6 1.04-2.96 1.04h-3.3V8.86h3.3c1.36 0 2.3.4 2.96 1.06.7.7 1.06 1.62 1.06 2.83 0 1.2-.36 2.14-1.06 2.85Z" />
          <path d="M14.4 10.26h-1.6v4.74h1.6c1.74 0 2.54-1.05 2.54-2.37 0-1.2-.76-2.37-2.54-2.37Z" fill="var(--surface)" />
        </Svg>
      );
    case "stackoverflow":
      return (
        <Svg solid className={className}>
          <path d="M17.36 20.2v-5.38h1.79V22H3.85v-7.18h1.79v5.38h11.72Z" />
          <path d="m7.6 13.27 8.76 1.83.37-1.76-8.76-1.83-.37 1.76Zm1.16-4.2 8.11 3.78.76-1.62-8.11-3.79-.76 1.63Zm2.25-3.99 6.87 5.72 1.15-1.38-6.87-5.72-1.15 1.38ZM15.47 1l-1.46 1.08 5.33 7.17 1.46-1.08L15.47 1ZM7.41 16.86h8.95v-1.79H7.41v1.79Z" />
        </Svg>
      );
    default:
      return (
        <Svg className={className}>
          <path d="M10 14 21 3M21 3h-6M21 3v6M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
        </Svg>
      );
  }
}
