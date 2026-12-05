import { useEffect } from "react";

import { Box, Button, Container, Typography } from "@mui/material";

import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useI18n } from "../i18n";
import { CLINICS } from "../i18n/clinics";
import { cardHover } from "../theme/motion";

const DEMO = "https://qawsan-clinic.vercel.app/auth";
const SHOTS = ["appointments", "finance", "patient"];

interface Props {
  mode: "light" | "dark";
  onToggleTheme: () => void;
}

const heading = { m: 0, mb: 3, fontWeight: 700, fontSize: { xs: 26, md: 34 }, lineHeight: 1.35 };
const card = {
  p: 3,
  borderRadius: "20px",
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
};
const pill = { minHeight: 52, px: 3.5, borderRadius: 999, fontWeight: 700, fontSize: 16 };

function Clinics({ mode, onToggleTheme }: Props) {
  const { to, locale } = useI18n();
  const c = CLINICS[locale];
  // the system itself is Arabic and Turkish; English visitors see the Turkish screens
  const shotLang = locale === "ar" ? "ar" : "tr";

  useEffect(() => {
    document.title = c.metaTitle;
  }, [c.metaTitle]);

  const demoButton = (
    <Button
      component="a"
      href={DEMO}
      target="_blank"
      rel="noopener noreferrer"
      variant="contained"
      size="large"
      sx={{ ...pill, color: "#04110C" }}
    >
      {c.tryDemo}
    </Button>
  );

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Navbar mode={mode} onToggleTheme={onToggleTheme} />

      <Container component="main" maxWidth="lg" sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 8, md: 12 } }}>
        <Box sx={{ textAlign: "center", maxWidth: 760, mx: "auto" }}>
          <Typography sx={{ m: 0, mb: 1.5, color: "primary.main", fontWeight: 700 }}>{c.eyebrow}</Typography>
          <Typography
            component="h1"
            sx={{ m: 0, mb: 2.5, fontWeight: 700, fontSize: { xs: 36, sm: 50, md: 64 }, lineHeight: 1.2 }}
          >
            {c.title1}{" "}
            <Box component="span" sx={{ color: "primary.main" }}>
              {c.title2}
            </Box>
          </Typography>
          <Typography sx={{ m: 0, mb: 4, color: "text.secondary", fontSize: { xs: 16, md: 19 }, lineHeight: 1.9 }}>
            {c.lead}
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "center" }}>
            {demoButton}
            <Button component="a" href={to("/start-project")} variant="outlined" size="large" sx={pill}>
              {c.contact}
            </Button>
          </Box>
        </Box>

        <Box component="section" sx={{ mt: { xs: 9, md: 13 } }}>
          <Typography component="h2" sx={heading}>
            {c.shotsTitle}
          </Typography>
          <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" } }}>
            {SHOTS.map((shot, i) => (
              <Box component="figure" key={shot} sx={{ m: 0, textAlign: "center", width: "100%", maxWidth: 320, mx: "auto" }}>
                <Box
                  component="img"
                  src={`/images/clinic/${shot}-${shotLang}.png`}
                  alt={c.shots[i]}
                  width={1170}
                  height={4500}
                  loading="lazy"
                  sx={{
                    display: "block",
                    width: "100%",
                    height: "auto",
                    aspectRatio: "9 / 18",
                    objectFit: "cover",
                    objectPosition: "top",
                    borderRadius: "28px",
                    border: "6px solid",
                    borderColor: "divider",
                  }}
                />
                <Typography component="figcaption" sx={{ mt: 1.5, fontWeight: 600 }}>
                  {c.shots[i]}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography sx={{ m: 0, mt: 2, color: "text.secondary", fontSize: 13, textAlign: "center" }}>
            {c.shotsNote}
          </Typography>
        </Box>

        <Box component="section" sx={{ mt: { xs: 9, md: 13 } }}>
          <Typography component="h2" sx={heading}>
            {c.featuresTitle}
          </Typography>
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" } }}>
            {c.features.map(([title, text]) => (
              <Box key={title} sx={{ ...card, ...cardHover }}>
                <Typography component="h3" sx={{ m: 0, mb: 1, fontWeight: 700, fontSize: 18 }}>
                  {title}
                </Typography>
                <Typography sx={{ m: 0, color: "text.secondary", lineHeight: 1.8 }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box component="section" sx={{ mt: { xs: 9, md: 13 } }}>
          <Typography component="h2" sx={heading}>
            {c.stepsTitle}
          </Typography>
          <Box component="ol" sx={{ listStyle: "none", m: 0, mb: 3, p: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" } }}>
            {c.steps.map((step, i) => (
              <Box component="li" key={step} sx={card}>
                <Typography sx={{ m: 0, color: "primary.main", fontWeight: 700, fontSize: 24 }}>{i + 1}</Typography>
                <Typography sx={{ m: 0, mt: 0.5 }}>{step}</Typography>
              </Box>
            ))}
          </Box>
          {demoButton}
        </Box>

        <Box component="section" sx={{ ...card, mt: { xs: 9, md: 13 }, p: { xs: 4, md: 6 }, textAlign: "center" }}>
          <Typography component="h2" sx={heading}>
            {c.visitTitle}
          </Typography>
          <Typography sx={{ m: 0, mb: 3, color: "text.secondary", lineHeight: 1.9 }}>{c.visitText}</Typography>
          <Button component="a" href={to("/start-project")} variant="contained" size="large" sx={{ ...pill, color: "#04110C" }}>
            {c.visitCta}
          </Button>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}

export default Clinics;
