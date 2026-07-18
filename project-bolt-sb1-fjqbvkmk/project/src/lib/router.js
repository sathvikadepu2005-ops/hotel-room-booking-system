import { useEffect, useState } from "react";

function parseHash() {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = hash.split("?");
  const path = pathPart || "/";
  const query = new URLSearchParams(queryPart || "");
  return { path, params: {}, query };
}

export function useRouter() {
  const [route, setRoute] = useState(parseHash());

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}

export function navigate(path) {
  window.location.hash = path;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function matchRoute(route, pattern) {
  const rParts = route.path.split("/").filter(Boolean);
  const pParts = pattern.split("/").filter(Boolean);
  if (rParts.length !== pParts.length) return null;
  const params = {};
  for (let i = 0; i < pParts.length; i++) {
    if (pParts[i].startsWith(":")) {
      params[pParts[i].slice(1)] = decodeURIComponent(rParts[i]);
    } else if (pParts[i] !== rParts[i]) {
      return null;
    }
  }
  return params;
}
