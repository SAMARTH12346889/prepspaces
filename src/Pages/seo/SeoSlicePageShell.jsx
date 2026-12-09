import React, { useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";
import AIInterviewSeoView from "../../Componets/AIInterviewSeoView";
import NotFound from "../NotFound";
import { resolveInterviewSeoRoute } from "../../../backend/src/seo/urlRegistry.js";
import { assembleInterviewSeoPage } from "../../../backend/src/seo/seoPageAssembler.js";

export default function SeoSlicePageShell({ authoredMap }) {
  const { pathname } = useLocation();

  const resolved = useMemo(() => resolveInterviewSeoRoute(pathname), [pathname]);

  const page = useMemo(() => {
    if (!resolved || resolved.isRedirectAlias || !resolved.entry) return null;
    const authored = authoredMap?.[resolved.entry.path];
    if (!authored) return null;
    return assembleInterviewSeoPage(resolved.entry, authored);
  }, [resolved, authoredMap]);

  if (resolved?.isRedirectAlias && resolved.redirectTo) {
    return <Navigate to={resolved.redirectTo} replace />;
  }

  if (!page) {
    return <NotFound />;
  }

  return <AIInterviewSeoView page={page} />;
}
