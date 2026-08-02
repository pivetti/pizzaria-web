import type { Benefit } from "@/types";
export function FeatureIcon({ name }: { name: Benefit["icon"] }) {
  const paths = { heart: "M12 21s-7-4.4-9.2-8.5C.5 8.2 3 4 7 4c2.2 0 3.7 1.2 5 2.8C13.3 5.2 14.8 4 17 4c4 0 6.5 4.2 4.2 8.5C19 16.6 12 21 12 21Z", leaf: "M20 4C11 4 5 8 5 15c0 2.8 2 5 5 5 7 0 10-8 10-16ZM4 21c3-6 7-9 13-12", fire: "M12 22c4.4 0 8-3.1 8-7.5 0-3.5-2-6.5-6-10.5.2 3-1 5-2.5 6.3C10.7 7.8 9 6 7 5c.5 3-3 5.8-3 9.5C4 18.9 7.6 22 12 22Z", bike: "M5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm14 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 15l3-7h4l4 7m-8-7-2-3h-2m4 10h4l-3-7" };
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-none stroke-current stroke-[1.7]" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
