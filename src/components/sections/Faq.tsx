import { Box, Container, Typography } from "@mui/material";

import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";

import SectionHeading from "../common/SectionHeading";
import { useI18n } from "../../i18n";
import { SITE } from "../../i18n/site";
import { fade } from "../../theme/motion";

/** How to order, and common questions. Native <details>, so the answers are in the HTML and work without JavaScript. */
function Faq() {
  const { locale } = useI18n();
  const { faq, order } = SITE[locale];

  return (
    <Box component="section" id="faq" sx={{ position: "relative", py: { xs: 8, sm: 10, md: 14 } }}>
      <Container maxWidth={false} sx={{ maxWidth: 1080, px: { xs: 2.5, sm: 3, md: 4 } }}>
        <SectionHeading tag="FAQ" title1={faq.title1} title2={faq.title2} />

        <Box sx={{ display: "grid", gap: { xs: 4, md: 5 }, gridTemplateColumns: { xs: "1fr", md: "0.8fr 1.2fr" }, alignItems: "start" }}>
          <Box>
            <Typography component="h3" sx={{ m: 0, mb: 2.5, fontSize: { xs: 21, md: 24 }, fontWeight: 700 }}>
              {order.title}
            </Typography>
            <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 2 }}>
              {order.steps.map((step, i) => (
                <Box component="li" key={step} sx={{ display: "flex", gap: 1.75, alignItems: "flex-start" }}>
                  <Box
                    aria-hidden="true"
                    sx={{ flexShrink: 0, width: 32, height: 32, borderRadius: "50%", display: "grid", placeItems: "center", bgcolor: "primary.main", color: "primary.contrastText", fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 700 }}
                  >
                    {i + 1}
                  </Box>
                  <Typography sx={{ m: 0, fontSize: 16, lineHeight: 1.85 }}>{step}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box sx={{ display: "grid", gap: 1.25 }}>
            {faq.items.map(({ q, a }) => (
              <Box
                component="details"
                key={q}
                sx={{
                  borderRadius: "18px",
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  "&[open] .faq-arrow": { rotate: "180deg" },
                }}
              >
                <Box
                  component="summary"
                  sx={{ listStyle: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, px: 2.5, py: 2, fontSize: 16.5, fontWeight: 600, lineHeight: 1.6, "&::-webkit-details-marker": { display: "none" } }}
                >
                  {q}
                  <ExpandMoreRoundedIcon className="faq-arrow" sx={{ flexShrink: 0, color: "primary.main", transition: fade(["rotate"], 320) }} />
                </Box>
                <Typography sx={{ m: 0, px: 2.5, pb: 2.25, fontSize: 15.5, lineHeight: 1.95, color: "text.secondary" }}>{a}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default Faq;
