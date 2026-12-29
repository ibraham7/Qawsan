import { Box, Container, Typography, useTheme } from "@mui/material";

import CountUp from "../common/CountUp";
import ScrollReveal from "../common/ScrollReveal";
import { satisfactionPercent, useReviews } from "../../data/reviews";
import { useProjects } from "../../data/projects";
import { useI18n } from "../../i18n";
import { SITE } from "../../i18n/site";
import { bob, drift, seeded, shimmerText } from "../../theme/animations";
import { GREEN, fade } from "../../theme/motion";

/** A big shimmering number that counts up, with an optional + or % after it. */
function BigNumber({ value, suffix }: { value: number; suffix?: string }) {
  const isDark = useTheme().palette.mode === "dark";
  return (
    <Typography
      component="div"
      dir="ltr"
      sx={{
        fontFamily: "Inter, sans-serif",
        fontSize: { xs: 64, md: 96 },
        fontWeight: 800,
        lineHeight: 1,
        letterSpacing: "-0.04em",
        ...(isDark ? shimmerText() : shimmerText("#006B45", "#009A62")),
      }}
    >
      <CountUp to={value} />
      {suffix}
    </Typography>
  );
}

function WhyQawsan() {
  const { t, locale } = useI18n();
  const { sectors } = SITE[locale];
  // the published work listed above, so the number always matches what visitors can open
  const live = useProjects().filter((p) => p.link && p.link !== "#").length;
  const { list: reviews } = useReviews();
  const satisfaction = satisfactionPercent(reviews);
  const hasSatisfaction = reviews.length > 0;
  const isDark = useTheme().palette.mode === "dark";

  return (
    <Box component="section" id="why-qawsan" sx={{ position: "relative", py: { xs: 10, md: 16 }, bgcolor: "transparent" }}>
      {/* slow light behind the section (inline top/left/right: physical, not mirrored) */}
      {[
        { style: { top: "6%", left: "-12%" }, size: 520, d: 0, dur: 52 },
        { style: { bottom: "6%", right: "-12%" }, size: 460, d: -20, dur: 64 },
      ].map((b, i) => (
        <Box
          key={i}
          aria-hidden="true"
          style={b.style}
          sx={{
            position: "absolute",
            width: b.size,
            height: b.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${GREEN}, 0.08) 0%, transparent 70%)`,
            pointerEvents: "none",
            animation: `${drift} ${b.dur}s ease-in-out ${b.d}s infinite`,
          }}
        />
      ))}

      <Container maxWidth={false} sx={{ position: "relative", maxWidth: 1280, px: { xs: 2.5, sm: 3, md: 4 } }}>
        {/* heading */}
        <Box sx={{ textAlign: "center", mb: { xs: 5, md: 7 } }}>
          <Typography
            component="span"
            dir="ltr"
            sx={{ display: "block", mb: 2.5, fontFamily: "Inter, sans-serif", fontSize: { xs: 11, md: 13 }, fontWeight: 500, letterSpacing: "0.12em", color: "primary.main" }}
          >
            {"{ WHY QAWSAN }"}
          </Typography>

          <Typography
            component="h2"
            sx={{ m: 0, mx: "auto", maxWidth: 820, fontSize: { xs: 32, sm: 42, md: 56 }, lineHeight: { xs: 1.3, md: 1.2 }, fontWeight: 700, letterSpacing: "-0.025em", color: "text.primary" }}
          >
            {t.why.title1}
            <Box component="span" sx={{ display: "block", ...(isDark ? shimmerText() : shimmerText("#006B45", "#009A62")) }}>
              {t.why.title2}
            </Box>
          </Typography>

          <Typography sx={{ m: 0, mx: "auto", mt: 2.5, maxWidth: 620, fontSize: { xs: 15, md: 17.5 }, lineHeight: 1.9, color: "text.secondary" }}>
            {t.why.lead}
          </Typography>
        </Box>

        {/* what we've done: the numbers, one big band */}
        <ScrollReveal variant="scale">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: hasSatisfaction ? "1fr 1.25fr 1fr" : "1fr 1.25fr" },
              borderRadius: { xs: "26px", md: "36px" },
              border: "1px solid",
              borderColor: `rgba(${GREEN}, 0.28)`,
              bgcolor: "background.paper",
              overflow: "hidden",
              mb: { xs: 2.5, md: 3.5 },
              // thin dividers between the cells (explicit colour: theme tokens are lost in nested selectors)
              "& > *:not(:first-of-type)": {
                borderTop: { xs: `1px solid rgba(${GREEN}, 0.16)`, md: 0 },
                borderInlineStart: { md: `1px solid rgba(${GREEN}, 0.16)` },
              },
            }}
          >
            {/* live projects */}
            <Box sx={{ textAlign: "center", px: { xs: 2, md: 4 }, py: { xs: 4, md: 6 } }}>
              <BigNumber value={live} />
              <Typography sx={{ m: 0, mt: 1.75, fontSize: { xs: 16, md: 18 }, fontWeight: 600, lineHeight: 1.6, color: "text.primary" }}>
                {t.why.stats.projects.label(live)}
              </Typography>
              <Typography sx={{ m: 0, mt: 0.75, fontSize: { xs: 13.5, md: 15 }, color: "text.secondary" }}>
                {t.why.stats.projects.sub}
              </Typography>
            </Box>

            {/* industries: a floating cloud of tags instead of a small number */}
            <Box sx={{ position: "relative", px: { xs: 2, md: 4 }, py: { xs: 4, md: 6 }, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
              <Typography sx={{ m: 0, mb: 2.5, fontSize: { xs: 16, md: 18 }, fontWeight: 600, color: "text.primary" }}>
                {sectors.label}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: { xs: 1, md: 1.5 }, maxWidth: 520 }}>
                {sectors.items.map((item, i) => (
                  <Box
                    key={item}
                    sx={{
                      px: { xs: 1.75, md: 2.5 },
                      py: { xs: 0.9, md: 1.2 },
                      borderRadius: 99,
                      border: "1px solid",
                      borderColor: `rgba(${GREEN}, 0.3)`,
                      bgcolor: `rgba(${GREEN}, 0.08)`,
                      color: "primary.main",
                      fontSize: { xs: 14.5, md: 17 },
                      fontWeight: 600,
                      transition: fade(["background-color", "border-color", "color"], 420),
                      animation: `${bob} ${(3.6 + seeded(i, 5) * 2.6).toFixed(2)}s ease-in-out ${(-seeded(i, 8) * 4).toFixed(2)}s infinite`,
                      "&:hover": { bgcolor: "primary.main", color: "primary.contrastText", borderColor: "primary.main" },
                    }}
                  >
                    {item}
                  </Box>
                ))}
              </Box>
            </Box>

            {/* satisfaction, from the real ratings; shown only when there are reviews */}
            {hasSatisfaction && (
              <Box sx={{ textAlign: "center", px: { xs: 2, md: 4 }, py: { xs: 4, md: 6 } }}>
                <BigNumber value={satisfaction} suffix="%" />
                <Typography sx={{ m: 0, mt: 1.75, fontSize: { xs: 16, md: 18 }, fontWeight: 600, lineHeight: 1.6, color: "text.primary" }}>
                  {t.why.stats.satisfaction.label}
                </Typography>
                <Typography sx={{ m: 0, mt: 0.75, fontSize: { xs: 13.5, md: 15 }, color: "text.secondary" }}>
                  {t.why.stats.satisfaction.sub}
                </Typography>
              </Box>
            )}
          </Box>
        </ScrollReveal>

      </Container>
    </Box>
  );
}

export default WhyQawsan;
