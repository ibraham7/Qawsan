import { Box, Typography, useTheme } from "@mui/material";

import { shimmerText } from "../../theme/animations";

interface Props {
  /** short decorative Latin label, the same in every language */
  tag: string;
  title1: string;
  title2: string;
  lead?: string;
}

/** The centred heading the home sections share: label, two-line title, one sentence. */
function SectionHeading({ tag, title1, title2, lead }: Props) {
  const isDark = useTheme().palette.mode === "dark";
  return (
    <Box sx={{ textAlign: "center", mb: { xs: 5, md: 7 } }}>
      <Typography
        component="span"
        dir="ltr"
        sx={{ display: "block", mb: 2.5, fontFamily: "Inter, sans-serif", fontSize: { xs: 11, md: 13 }, fontWeight: 500, letterSpacing: "0.12em", color: "primary.main" }}
      >
        {`{ ${tag} }`}
      </Typography>
      <Typography
        component="h2"
        sx={{ m: 0, mx: "auto", maxWidth: 820, fontSize: { xs: 32, sm: 42, md: 56 }, lineHeight: { xs: 1.3, md: 1.2 }, fontWeight: 700, letterSpacing: "-0.025em", color: "text.primary" }}
      >
        {title1}{" "}
        <Box component="span" sx={{ display: "block", ...(isDark ? shimmerText() : shimmerText("#006B45", "#009A62")) }}>
          {title2}
        </Box>
      </Typography>
      {lead && (
        <Typography sx={{ m: 0, mx: "auto", mt: 2.5, maxWidth: 660, fontSize: { xs: 15, md: 17.5 }, lineHeight: 1.9, color: "text.secondary" }}>
          {lead}
        </Typography>
      )}
    </Box>
  );
}

export default SectionHeading;
