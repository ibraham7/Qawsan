import { useEffect } from "react";

import { Box, Button, Container, Typography } from "@mui/material";

import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { LOCALES, LOCALE_META, localizePath, useI18n } from "../i18n";

interface Props {
  mode: "light" | "dark";
  onToggleTheme: () => void;
}

/** Any address that is not a page. Built as /404.html, which Vercel serves for unknown paths. */
function NotFound({ mode, onToggleTheme }: Props) {
  const { t, to } = useI18n();

  useEffect(() => {
    document.title = `${t.notFound.title} | Qawsan`;
  }, [t.notFound.title]);

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Navbar mode={mode} onToggleTheme={onToggleTheme} />
      <Container component="main" maxWidth="sm" sx={{ textAlign: "center", pt: { xs: 12, md: 18 }, pb: { xs: 10, md: 16 } }}>
        <Typography aria-hidden="true" dir="ltr" sx={{ m: 0, mb: 1, fontFamily: "Inter, sans-serif", fontSize: { xs: 64, md: 96 }, fontWeight: 800, lineHeight: 1.1, color: "primary.main" }}>
          {"{ 404 }"}
        </Typography>
        <Typography component="h1" sx={{ m: 0, mb: 1.5, fontSize: { xs: 26, md: 34 }, fontWeight: 700, lineHeight: 1.4 }}>
          {t.notFound.title}
        </Typography>
        <Typography sx={{ m: 0, mb: 4, color: "text.secondary", lineHeight: 1.9 }}>{t.notFound.text}</Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "center", mb: 4 }}>
          <Button href={to("/")} variant="contained" size="large">
            {t.notFound.home}
          </Button>
          <Button href={to("/start-project")} variant="outlined" size="large">
            {t.nav.start}
          </Button>
        </Box>
        <Box dir="ltr" sx={{ display: "flex", gap: 3, justifyContent: "center", fontSize: 14 }}>
          {LOCALES.map((l) => (
            <Box key={l} component="a" href={localizePath(l, "/")} hrefLang={l} lang={l} sx={{ color: "text.secondary", textDecoration: "underline", textUnderlineOffset: 4 }}>
              {LOCALE_META[l].name}
            </Box>
          ))}
        </Box>
      </Container>
      <Footer />
    </Box>
  );
}

export default NotFound;
