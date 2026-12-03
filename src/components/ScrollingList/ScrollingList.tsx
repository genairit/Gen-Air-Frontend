import { Box } from "@mui/material";
import { type ReactNode } from "react";

export default function ScrollingList({ children }: { children: ReactNode }) {
  return (
    <Box data-app-scroll-region="list" sx={{ minHeight: 0, minWidth: 0, overflow: "auto" }}>
      {children}
    </Box>
  );
}
