// Server components that render admin-entered snippets:
// - HeadScripts / BodyScripts: site-wide tracking from Admin → Settings
// - SeoScript: per-page "SEO → Script" field (e.g. JSON-LD structured data)

type Attrs = Record<string, string | boolean>;

// HTML attribute names React expects in camelCase.
const RENAME: Record<string, string> = {
  class: "className",
  charset: "charSet",
  crossorigin: "crossOrigin",
  "http-equiv": "httpEquiv",
  referrerpolicy: "referrerPolicy",
  nomodule: "noModule",
  fetchpriority: "fetchPriority",
  itemprop: "itemProp",
};
const BOOLEAN = new Set(["async", "defer", "nomodule"]);

function parseAttrs(source: string): Attrs {
  const attrs: Attrs = {};
  const re = /([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const m of source.matchAll(re)) {
    const name = m[1].toLowerCase();
    const value = m[2] ?? m[3] ?? m[4];
    attrs[RENAME[name] ?? name] = BOOLEAN.has(name) ? true : (value ?? "");
  }
  return attrs;
}

// Elements valid in <head>; anything else in a snippet is ignored.
const SNIPPET_TAG_RE =
  /<!--[\s\S]*?-->|<(script|noscript|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<(meta|link|base)\b([^>]*?)\/?>/gi;

/** Converts an HTML snippet into real React elements (so scripts are server-rendered intact). */
function snippetToElements(
  html: string,
  keyPrefix: string,
  fieldName: string,
  nonce?: string,
): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  let i = 0;

  for (const m of html.matchAll(SNIPPET_TAG_RE)) {
    if (m[0].startsWith("<!--")) continue;
    const key = `${keyPrefix}-${i++}`;

    if (m[1]) {
      const Tag = m[1].toLowerCase() as "script" | "noscript" | "style";
      const attrs = parseAttrs(m[2]);
      // CSP: admin-entered scripts carry this request's nonce (browsers hide it after load,
      // hence suppressHydrationWarning)
      if (Tag === "script" && nonce) Object.assign(attrs, { nonce, suppressHydrationWarning: true });
      const inner = m[3];
      elements.push(
        inner.trim() ? (
          <Tag key={key} {...attrs} dangerouslySetInnerHTML={{ __html: inner }} />
        ) : (
          <Tag key={key} {...attrs} />
        ),
      );
    } else if (m[4]) {
      const Tag = m[4].toLowerCase() as "meta" | "link" | "base";
      elements.push(<Tag key={key} {...parseAttrs(m[5])} />);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    const leftover = html.replace(SNIPPET_TAG_RE, "").trim();
    if (leftover) {
      console.warn(
        `[snippet] ${fieldName} contains unsupported content that was ignored:`,
        leftover.slice(0, 200),
      );
    }
  }

  return elements;
}

/**
 * Header Script → real <script>/<noscript>/<style>/<meta>/<link> elements inside
 * the server-rendered <head>, so they behave as if pasted into the HTML
 * (Google Analytics, Tag Manager, Search Console verification, etc.).
 */
export function HeadScripts({ html, nonce }: { html: string; nonce?: string }) {
  if (!html) return null;
  return <>{snippetToElements(html, "tracking-head", "Header Script", nonce)}</>;
}

/** Adds the CSP nonce to every <script> tag in raw HTML (replacing any pasted nonce). */
function addNonce(html: string, nonce?: string) {
  if (!nonce) return html;
  return html.replace(/<script\b([^>]*)>/gi, (_, attrs: string) => {
    const clean = attrs.replace(/\snonce\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    return `<script nonce="${nonce}"${clean}>`;
  });
}

/**
 * Body Script → inserted as-is at the very top of <body>
 * (e.g. Google Tag Manager's <noscript> iframe). Scripts in it run on page load.
 */
export function BodyScripts({ html, nonce }: { html: string; nonce?: string }) {
  if (!html) return null;
  return (
    <div
      data-tracking="body"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: addNonce(html, nonce) }}
    />
  );
}

/** True if the text is a bare JSON value (e.g. JSON-LD pasted without its <script> tag). */
function isBareJson(text: string) {
  if (!/^[[{]/.test(text)) return false;
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Per-page "SEO → Script" field. Typically JSON-LD structured data.
 * <script>/<noscript>/<style> render with the page; <meta>/<link> are hoisted
 * into <head> by React. Bare JSON is wrapped in <script type="application/ld+json">.
 */
export function SeoScript({ html }: { html?: string | null }) {
  const snippet = html?.trim();
  if (!snippet) return null;

  if (isBareJson(snippet)) {
    return (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: snippet }}
      />
    );
  }

  return <>{snippetToElements(snippet, "seo-script", "SEO Script")}</>;
}
