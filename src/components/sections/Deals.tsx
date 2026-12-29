import { Box, Button, Container, Typography } from "@mui/material";

import EventRepeatOutlinedIcon from "@mui/icons-material/EventRepeatOutlined";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";

import ScrollReveal from "../common/ScrollReveal";
import SectionHeading from "../common/SectionHeading";
import SpotCard from "../common/SpotCard";
import { useI18n } from "../../i18n";
import { DEAL_KEYS, SITE } from "../../i18n/site";
import { GREEN } from "../../theme/motion";

const ICONS = { buy: KeyOutlinedIcon, rent: EventRepeatOutlinedIcon } as const;
const ROWS = ["includes", "suits", "end"] as const;

/** Buying once or renting monthly, side by side. No figures: the owner has not chosen how prices are shown. */
function Deals() {
  const { to, locale } = useI18n();
  const d = SITE[locale].deals;

  return (
    <Box component="section" id="buy-or-rent" sx={{ position: "relative", py: { xs: 8, sm: 10, md: 14 } }}>
      <Container maxWidth={false} sx={{ maxWidth: 1080, px: { xs: 2.5, sm: 3, md: 4 } }}>
        <SectionHeading tag="BUY OR RENT" title1={d.title1} title2={d.title2} lead={d.lead} />

        <Box sx={{ display: "grid", gap: { xs: 2, md: 2.5 }, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
          {DEAL_KEYS.map((key, i) => {
            const Icon = ICONS[key];
            const deal = d.list[key];
            return (
              <ScrollReveal fill key={key} delay={i * 100}>
                <SpotCard sx={{ display: "flex", flexDirection: "column" }}>
                  <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.75, mb: 3 }}>
                    <Box
                      aria-hidden="true"
                      sx={{ flexShrink: 0, width: 52, height: 52, borderRadius: "16px", display: "grid", placeItems: "center", color: "primary.main", bgcolor: `rgba(${GREEN}, 0.1)`, border: "1px solid", borderColor: `rgba(${GREEN}, 0.3)` }}
                    >
                      <Icon sx={{ fontSize: 27 }} />
                    </Box>
                    <Typography component="h3" sx={{ m: 0, fontSize: { xs: 22, md: 26 }, fontWeight: 700, lineHeight: 1.35 }}>
                      {deal.name}
                    </Typography>
                  </Box>
                  <Box component="dl" sx={{ position: "relative", m: 0, mb: 3, display: "grid", gap: 2.25 }}>
                    {ROWS.map((row) => (
                      <Box key={row}>
                        <Typography component="dt" sx={{ m: 0, mb: 0.5, fontSize: 14, fontWeight: 600, color: "primary.main" }}>
                          {d.rows[row]}
                        </Typography>
                        <Typography component="dd" sx={{ m: 0, fontSize: { xs: 15.5, md: 16 }, lineHeight: 1.85, color: "text.primary" }}>
                          {deal[row]}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                  <Button
                    href={to(`/start-project?deal=${key}`)}
                    variant="outlined"
                    size="large"
                    sx={{ mt: "auto", alignSelf: { xs: "stretch", sm: "flex-start" }, minHeight: 50, px: 3.5, borderRadius: 999, fontWeight: 700 }}
                  >
                    {deal.cta}
                  </Button>
                </SpotCard>
              </ScrollReveal>
            );
          })}
        </Box>

        <Typography sx={{ m: 0, mx: "auto", mt: 3, maxWidth: 680, textAlign: "center", fontSize: 15, lineHeight: 1.9, color: "text.secondary" }}>
          {d.note}
        </Typography>
      </Container>
    </Box>
  );
}

export default Deals;
