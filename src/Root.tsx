import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { CacheProvider } from "@emotion/react";
import type { EmotionCache } from "@emotion/cache";
import { Box, CssBaseline, ThemeProvider } from "@mui/material";

import App from "./App";
import ConsentBanner from "./components/common/ConsentBanner";
import SpaceBackdrop from "./components/common/SpaceBackdrop";
import { I18nProvider, LOCALE_META, splitLocale } from "./i18n";
import { cacheFor } from "./theme/rtl";
import { createQawsanTheme } from "./theme/theme";

const StartProject = lazy(() => import("./pages/StartProject"));
const Admin = lazy(() => import("./pages/Admin"));
const Prospects = lazy(() => import("./pages/Prospects"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Review = lazy(() => import("./pages/Review"));
const Legal = lazy(() => import("./pages/Legal"));
const Clinics = lazy(() => import("./pages/Clinics"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Assistant = lazy(() => import("./components/common/Assistant"));

interface RootProps {
  path: string;
  // the prerender passes a fresh cache per page so it can collect the CSS
  cache?: EmotionCache;
}

function Root({ path, cache }: RootProps) {
  const { locale, path: route } = splitLocale(path);
  const dir = LOCALE_META[locale].dir;

  const [mode, setMode] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("qawsan-mode");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      /* storage unavailable (or prerendering) */
    }
    return "dark";
  });

  const theme = useMemo(() => createQawsanTheme(mode, dir), [mode, dir]);

  // the prerendered HTML already carries these; keep them right after client-side changes too
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  // the live app replaces the prerendered copy, which loses the jump to /#section. Repeat it, and
  // again while the page is still settling, until the visitor starts moving by themselves
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const jump = () => document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    const settling = new ResizeObserver(jump);
    settling.observe(document.body);
    const stop = () => {
      settling.disconnect();
      clearTimeout(timer);
      for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) window.removeEventListener(event, stop);
    };
    const timer = setTimeout(stop, 2500);
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) window.addEventListener(event, stop, { passive: true });
    return stop;
  }, []);

  const handleToggleTheme = () => {
    setMode((current) => {
      const next = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("qawsan-mode", next);
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  };

  const isStartProject = route === "/start-project";
  const isProspects = route === "/prospects";
  // private pages: no space backdrop, no consent banner
  const isAdmin = route === "/admin" || isProspects;
  const isBlog = route === "/blog";
  const isReview = route === "/review";
  const isClinics = route === "/clinics";
  const legalKind = route === "/privacy" ? "privacy" : route === "/terms" ? "terms" : route === "/cookies" ? "cookies" : null;
  const postSlug = route.startsWith("/blog/") ? route.slice("/blog/".length) : null;

  return (
    <I18nProvider locale={locale} path={route}>
      <CacheProvider value={cache ?? cacheFor(locale)}>
        <ThemeProvider theme={theme}>
          <CssBaseline />

          {/* stars and planets behind every public page */}
          {!isAdmin && <SpaceBackdrop />}
          {!isAdmin && <ConsentBanner />}
          {/* browser only: it asks the server whether the chat is switched on */}
          {!isAdmin && typeof window !== "undefined" && (
            <Suspense fallback={null}>
              <Assistant />
            </Suspense>
          )}

          <Box sx={{ position: "relative", zIndex: 1 }}>
          {isProspects ? (
            <Suspense fallback={null}>
              <Prospects />
            </Suspense>
          ) : isAdmin ? (
            <Suspense fallback={null}>
              <Admin />
            </Suspense>
          ) : legalKind ? (
            <Suspense fallback={null}>
              <Legal kind={legalKind} mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : isClinics ? (
            <Suspense fallback={null}>
              <Clinics mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : isReview ? (
            <Suspense fallback={null}>
              <Review mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : isBlog ? (
            <Suspense fallback={null}>
              <Blog mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : postSlug ? (
            <Suspense fallback={null}>
              <BlogPost slug={postSlug} mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : isStartProject ? (
            <Suspense fallback={null}>
              <StartProject mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : route !== "/" ? (
            <Suspense fallback={null}>
              <NotFound mode={mode} onToggleTheme={handleToggleTheme} />
            </Suspense>
          ) : (
            <App mode={mode} onToggleTheme={handleToggleTheme} />
          )}
          </Box>
        </ThemeProvider>
      </CacheProvider>
    </I18nProvider>
  );
}

export default Root;
