import { Box, Container, Typography } from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import DesignServicesOutlinedIcon from "@mui/icons-material/DesignServicesOutlined";
import HubOutlinedIcon from "@mui/icons-material/HubOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import ManageSearchOutlinedIcon from "@mui/icons-material/ManageSearchOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";

import ScrollReveal from "../common/ScrollReveal";
import SectionHeading from "../common/SectionHeading";
import SpotCard from "../common/SpotCard";
import { useI18n } from "../../i18n";
import { SERVICE_KEYS, SITE } from "../../i18n/site";
import type { ServiceKey } from "../../i18n/site";
import { GREEN } from "../../theme/motion";

const ICONS: Record<ServiceKey, typeof LanguageOutlinedIcon> = {
  website: LanguageOutlinedIcon,
  store: StorefrontOutlinedIcon,
  app: PhoneIphoneOutlinedIcon,
  software: DashboardCustomizeOutlinedIcon,
  automation: HubOutlinedIcon,
  aiready: ManageSearchOutlinedIcon,
  branding: PaletteOutlinedIcon,
  uiux: DesignServicesOutlinedIcon,
};

/** What Qawsan builds. Each card opens the project form with that service already chosen. */
function Services() {
  const { to, dir, locale } = useI18n();
  const s = SITE[locale].services;
  const Arrow = dir === "rtl" ? ArrowBackRoundedIcon : ArrowForwardRoundedIcon;

  return (
    <Box component="section" id="services" sx={{ position: "relative", py: { xs: 8, sm: 10, md: 14 } }}>
      <Container maxWidth={false} sx={{ maxWidth: 1280, px: { xs: 2.5, sm: 3, md: 4 } }}>
        <SectionHeading tag="SERVICES" title1={s.title1} title2={s.title2} lead={s.lead} />

        <Box
          component="ul"
          sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: { xs: 1.5, md: 2.5 }, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" } }}
        >
          {SERVICE_KEYS.map((key, i) => {
            const Icon = ICONS[key];
            return (
              <Box component="li" key={key}>
                <ScrollReveal fill delay={(i % 4) * 80}>
                  <SpotCard sx={{ p: { xs: 2.5, md: 3 }, display: "flex", flexDirection: "column", "&:focus-within": { borderColor: "primary.main" } }}>
                    <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.5, mb: 1.25 }}>
                      <Box
                        aria-hidden="true"
                        sx={{ flexShrink: 0, width: 44, height: 44, borderRadius: "14px", display: "grid", placeItems: "center", color: "primary.main", bgcolor: `rgba(${GREEN}, 0.1)`, border: "1px solid", borderColor: `rgba(${GREEN}, 0.3)` }}
                      >
                        <Icon sx={{ fontSize: 23 }} />
                      </Box>
                      <Typography component="h3" sx={{ m: 0, fontSize: { xs: 17.5, md: 18.5 }, fontWeight: 700, lineHeight: 1.45 }}>
                        {s.list[key].name}
                      </Typography>
                    </Box>
                    <Typography sx={{ position: "relative", m: 0, mb: 2, fontSize: 15, lineHeight: 1.85, color: "text.secondary" }}>
                      {s.list[key].text}
                    </Typography>
                    {/* the whole card is clickable through this link's ::after */}
                    <Box
                      component="a"
                      href={to(`/start-project?type=${key}`)}
                      data-track-service={key}
                      aria-label={`${s.order}: ${s.list[key].name}`}
                      sx={{
                        mt: "auto",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        fontSize: 14,
                        fontWeight: 600,
                        color: "primary.main",
                        "&::after": { content: '""', position: "absolute", inset: 0 },
                      }}
                    >
                      {s.order}
                      <Arrow sx={{ fontSize: 17 }} />
                    </Box>
                  </SpotCard>
                </ScrollReveal>
              </Box>
            );
          })}
        </Box>
      </Container>
    </Box>
  );
}

export default Services;
