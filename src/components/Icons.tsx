import { BookOpen } from "lucide-react";

export function WhatsAppIcon({
  className = "h-4 w-4 fill-current",
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

export function TikTokIcon({
  className = "h-4 w-4 fill-current",
}: {
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z" />
    </svg>
  );
}

export function BookPlaceholderIcon({
  className = "h-8 w-8 stroke-current",
}: {
  className?: string;
}) {
  return (
    <BookOpen className={className} strokeWidth={1.5} aria-hidden="true" />
  );
}

export function BookCornerIcon({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {/* Top open pages */}
      <path
        d="M5.5 8.5C9.3 8.5 13 9.2 16 11.3C19 9.2 22.7 8.5 26.5 8.5V18.8C22.7 18.8 19 19.4 16 21.3C13 19.4 9.3 18.8 5.5 18.8V8.5Z"
        stroke="#D15B79"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center spine */}
      <path
        d="M16 11.3V21.3"
        stroke="#D15B79"
        strokeWidth="1.1"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      {/* Second page layer underneath */}
      <path
        d="M3.8 11.4V21.2C8.3 21.2 12.4 21.9 16 23.6C19.6 21.9 23.7 21.2 28.2 21.2V11.4"
        stroke="#D15B79"
        strokeWidth="1.05"
        strokeOpacity="0.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Outer cover / bottom page layer */}
      <path
        d="M2.2 14.2V23.6C7.4 23.6 12 24.4 16 26C20 24.4 24.6 23.6 29.8 23.6V14.2"
        stroke="#D15B79"
        strokeWidth="1.05"
        strokeOpacity="0.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bookmark ribbon */}
      <path
        d="M20.6 8.9V14.8L21.9 13.7L23.2 14.8V8.6"
        fill="#D15B79"
        fillOpacity="0.85"
      />
    </svg>
  );
}
