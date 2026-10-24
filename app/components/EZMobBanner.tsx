"use client";

import { useEffect, useRef } from "react";

export default function EZMobBanner() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.text = `
      var __jscp = function() {
        for (var b = 0, a = window; a != a.parent;) ++b, a = a.parent;
        if (a = window.parent == window ? document.URL : document.referrer) {
          var c = a.indexOf("://");
          0 <= c && (a = a.substring(c + 3));
          c = a.indexOf("/");
          0 <= c && (a = a.substring(0, c));
        }
        var b = {
          pu: a,
          "if": b,
          rn: new Number(Math.floor(99999999 * Math.random()) + 1)
        }, a = [], d;
        for (d in b) a.push(d + "=" + encodeURIComponent(b[d]));
        return encodeURIComponent(a.join("&"));
      };

      document.write(
        '<scr' + 'ipt type="text/javascript" src="//cpm.ezmob.com/tag?zone_id=422095&size=300x250&subid=&j=' +
        __jscp() + '"><\\/scr' + 'ipt>'
      );
    `;

    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex w-full justify-center overflow-hidden"
      aria-label="Advertisement"
    />
  );
}