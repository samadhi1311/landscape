import type { PathRedactor } from "../path-redaction.js";
import type { EventProperties } from "../types.js";

const DEFAULT_EXTS = ["pdf", "zip", "doc", "docx", "xls", "xlsx", "csv", "dmg", "exe", "pkg"];
const INTERESTING = /^(a|button|input|select|textarea|label|summary)$/i;

export interface ClickOptions {
  emit: (name: string, properties: EventProperties) => void;
  clicks: boolean;
  outboundLinks: boolean;
  downloads: boolean;
  captureElementText: boolean;
  onRage?: (x: number, y: number, props: EventProperties) => void;
  extensions?: string[];
  redactPath?: PathRedactor;
}

export function startClicks(options: ClickOptions): () => void {
  const exts = options.extensions ?? DEFAULT_EXTS;

  const onClick = (event: Event): void => {
    const mouse = event as MouseEvent;
    const el = resolveTarget(event.target);
    if (!el) return;

    const x = mouse.clientX ?? 0;
    const y = mouse.clientY ?? 0;
    const props = elementProps(el, options.captureElementText, x, y);
    const href = typeof props.href === "string" ? props.href : "";
    if (href && options.redactPath) {
      props.href = redactHref(href, options.redactPath);
    }

    if (options.clicks) options.emit("$click", props);
    options.onRage?.(x, y, props);

    if (href && options.outboundLinks && isOutbound(href)) {
      options.emit("$outbound_link", { ...props, host: hostOf(href) });
    }
    if (href && options.downloads) {
      const file = matchDownload(el, href, exts);
      if (file) options.emit("$file_download", { ...props, ...file });
    }
  };

  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

function resolveTarget(target: EventTarget | null): Element | null {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.documentElement) {
    const html = node as HTMLElement;
    if (INTERESTING.test(node.tagName) || html.id || hasDataset(html)) return node;
    node = node.parentElement;
  }
  return target instanceof Element ? target : null;
}

function hasDataset(el: HTMLElement): boolean {
  return !!el.dataset && Object.keys(el.dataset).length > 0;
}

function elementProps(
  el: Element,
  captureText: boolean,
  x: number,
  y: number,
): EventProperties {
  const html = el as HTMLElement;
  const props: EventProperties = { tag: el.tagName.toLowerCase(), x, y };
  if (html.id) props.id = html.id;
  if (html.classList?.length) props.classList = Array.from(html.classList);
  const data: Record<string, string> = {};
  if (html.dataset) {
    for (const [key, value] of Object.entries(html.dataset)) {
      if (value !== undefined) data[key] = value;
    }
  }
  if (Object.keys(data).length) props.data = data;
  const href = html.getAttribute?.("href");
  if (href) props.href = href;
  if (captureText) {
    const text = html.innerText?.trim().slice(0, 128);
    if (text) props.text = text;
  }
  return props;
}

function redactHref(href: string, redactPath: PathRedactor): string {
  try {
    const url = new URL(href, location.href);
    url.pathname = redactPath(url.pathname);
    return href.includes("://") ? url.href : `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return redactPath(href);
  }
}

function isOutbound(href: string): boolean {
  try {
    const url = new URL(href, location.href);
    return url.origin !== location.origin && (url.protocol === "http:" || url.protocol === "https:");
  } catch {
    return false;
  }
}

function hostOf(href: string): string {
  try {
    return new URL(href, location.href).host;
  } catch {
    return "";
  }
}

function matchDownload(
  el: Element,
  href: string,
  exts: string[],
): { filename: string; extension: string } | undefined {
  if (el.hasAttribute("download")) {
    const filename = el.getAttribute("download") || filenameOf(href);
    return { filename, extension: extOf(filename) };
  }
  const filename = filenameOf(href);
  const extension = extOf(filename);
  if (exts.includes(extension)) return { filename, extension };
  return undefined;
}

function filenameOf(href: string): string {
  try {
    return new URL(href, location.href).pathname.split("/").pop() ?? "";
  } catch {
    return href.split("/").pop() ?? "";
  }
}

function extOf(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i >= 0 ? filename.slice(i + 1).toLowerCase() : "";
}
