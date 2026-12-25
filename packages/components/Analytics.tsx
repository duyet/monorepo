import { useEffect } from "react";

const importMetaEnv =
  typeof import.meta !== "undefined"
    ? ((import.meta as unknown as Record<string, unknown>).env as
        | Record<string, string>
        | undefined)
    : undefined;

const GA_MEASUREMENT_ID = importMetaEnv?.VITE_MEASUREMENT_ID;

const POSTHOG_API_KEY = importMetaEnv?.VITE_POSTHOG_KEY;

const SELINE_TOKEN = importMetaEnv?.VITE_SELINE_TOKEN;

function loadScript(
  src: string,
  attrs?: Record<string, string>
): HTMLScriptElement {
  const el = document.createElement("script");
  el.src = src;
  el.async = true;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("data-")) {
        el.dataset[k.slice(5)] = v;
      } else {
        el.setAttribute(k, v);
      }
    }
  }
  document.body.appendChild(el);
  return el;
}

function loadInlineScript(code: string): HTMLScriptElement {
  const el = document.createElement("script");
  el.textContent = code;
  document.body.appendChild(el);
  return el;
}

export default function AnalyticWrapper() {
  useEffect(() => {
    if (GA_MEASUREMENT_ID) {
      const ga = loadScript(
        `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
      );
      loadInlineScript(`
        window.dataLayer = window.dataLayer || [];
        function gtag(){window.dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${GA_MEASUREMENT_ID}', {
          cookie_domain: 'duyet.net',
          linker: { domains: [] }
        });
      `);
      // gtag decorates a click with _gl when the next host differs. Register
      // after gtag.js loads so this capture listener runs second and drops it
      // for duyet.net, which already shares one cookie.
      const stripGl = (event: MouseEvent) => {
        const node = event.target;
        if (!(node instanceof Element)) return;
        const anchor = node.closest("a");
        if (!anchor?.href) return;
        let url: URL;
        try {
          url = new URL(anchor.href);
        } catch {
          return;
        }
        const host = url.hostname;
        const ours = host === "duyet.net" || host.endsWith(".duyet.net");
        if (!ours || !url.searchParams.has("_gl")) return;
        url.searchParams.delete("_gl");
        const next = url.toString();
        anchor.href = next;
        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0 ||
          (anchor.target && anchor.target !== "_self")
        ) {
          return;
        }
        event.preventDefault();
        window.location.assign(next);
      };
      ga.addEventListener("load", () => {
        document.addEventListener("click", stripGl, true);
      });
    }

    if (SELINE_TOKEN) {
      loadScript("https://cdn.seline.so/seline.js", {
        "data-token": SELINE_TOKEN,
      });
    }

    // Load the pageview tag directly rather than from a `window.onload`
    // handler. This component mounts from a React effect, which runs long
    // after `load` has already fired, so the handler was never invoked and
    // pageview.js was never requested. Assigning `window.onload` also
    // clobbered any handler another script had already installed.
    loadScript("//pageview.duyet.net/pageview.js");

    loadInlineScript(`
      (function(c,l,a,r,i,t,y){
        c[a] = c[a] || function() { (c[a].q = c[a].q || []).push(arguments) };
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "h2lw6wemnl");
    `);

    if (POSTHOG_API_KEY) {
      loadInlineScript(`
        !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
        posthog.init('${POSTHOG_API_KEY}',{api_host:'https://app.posthog.com'})
      `);
    }

    loadScript("https://j.duyet.net/p.js");
  }, []);

  return null;
}
