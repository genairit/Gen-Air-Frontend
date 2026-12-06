import {
  APARTMENT_DOCUMENT_COPY,
  APARTMENT_COMMERCIAL_COPY,
} from "../../../../../../constants/apartment.constant";

import type { FC } from "react";
import { Box, Tooltip } from "@mui/material";
import Chip from "../../../../../../components/Chip/Chip";
import { theme } from "../../../../../../constants/theme.constants";
import { APARTMENT_COLUMN_STYLES } from "../apartment-columns.style";
import type { IApiApartmentDocumentLink } from "../../../../../../interfaces/api.interface";
import { getFileOnlyChip } from "../../../../../../utilities/apartment-commercial-cell.utility";
import type { IApartmentCommercialChip } from "../../../../../../utilities/apartment-commercial-cell.utility";

interface IApartmentCommercialCellProps {
  chip: IApartmentCommercialChip | null;
  documents?: IApiApartmentDocumentLink[];
}

const stopRowClick = (event: { stopPropagation: () => void }) => event.stopPropagation();

const FOCUS_RING = {
  outlineOffset: 2,
  outline: `2px solid ${theme.palette.primary}`,
};

const DocumentList: FC<{ documents: IApiApartmentDocumentLink[] }> = ({ documents }) => (
  <Box sx={{ gap: "2px", minWidth: 150, display: "flex", flexDirection: "column" }}>
    <Box component="span" sx={{ ...APARTMENT_COLUMN_STYLES.caption, padding: "2px 8px" }}>
      {APARTMENT_DOCUMENT_COPY.ALL_FILES}
    </Box>
    {documents.map(document => (
      <Box
        component="a"
        target="_blank"
        key={document.url}
        href={document.url}
        onClick={stopRowClick}
        rel="noopener noreferrer"
        sx={{
          gap: "10px",
          fontSize: 13,
          fontWeight: 600,
          display: "flex",
          padding: "6px 8px",
          alignItems: "center",
          textDecoration: "none",
          borderRadius: "10px",
          justifyContent: "space-between",
          color: theme.palette.charcoal,
          "&:hover": { backgroundColor: theme.palette.surfaceHover, color: theme.palette.primary },
          "&:focus-visible": FOCUS_RING,
        }}
      >
        {document.label}
        <Box aria-hidden component="span">
          {APARTMENT_DOCUMENT_COPY.OPEN_ARROW}
        </Box>
      </Box>
    ))}
  </Box>
);

const DocumentChip: FC<{
  chip: IApartmentCommercialChip;
  documents: IApiApartmentDocumentLink[];
}> = ({ chip, documents }) => {
  const [latest] = documents;
  const hasMany = documents.length > 1;
  const link = (
    <Box
      component="a"
      target="_blank"
      href={latest?.url}
      onClick={stopRowClick}
      rel="noopener noreferrer"
      aria-label={`${APARTMENT_DOCUMENT_COPY.OPEN_IN_DRIVE}: ${chip.label}`}
      sx={{
        gap: "4px",
        display: "inline-flex",
        alignItems: "center",
        textDecoration: "none",
        borderRadius: theme.radius.pill,
        color: theme.palette.textMuted,
        "&:hover": { color: theme.palette.primary },
        "&:hover > span:first-of-type": {
          boxShadow: `inset 0 0 0 1px ${theme.palette.airBlueOutline}`,
        },
        "&:focus-visible": FOCUS_RING,
      }}
    >
      <Chip label={chip.label} dotColor={chip.dotColor} />
      <Box aria-hidden component="span" sx={{ fontSize: 12 }}>
        {hasMany ? `+${documents.length - 1}` : APARTMENT_DOCUMENT_COPY.OPEN_ARROW}
      </Box>
    </Box>
  );

  if (!hasMany) {
    return link;
  }

  return (
    <Tooltip
      arrow={false}
      title={<DocumentList documents={documents} />}
      slotProps={{
        tooltip: {
          sx: {
            padding: "6px",
            color: theme.palette.charcoal,
            borderRadius: theme.radius.badge,
            backgroundColor: theme.palette.surface,
            border: `1px solid ${theme.glass.border}`,
            boxShadow: theme.glass.shadow,
          },
        },
      }}
    >
      {link}
    </Tooltip>
  );
};

const ApartmentCommercialCell: FC<IApartmentCommercialCellProps> = ({
  chip: statusChip,
  documents = [],
}) => {
  const chip = statusChip ?? getFileOnlyChip(documents);

  if (!chip) {
    return (
      <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
        {APARTMENT_COMMERCIAL_COPY.NONE}
      </Box>
    );
  }

  return (
    <Box sx={APARTMENT_COLUMN_STYLES.cell}>
      {documents.length > 0 ? (
        <DocumentChip chip={chip} documents={documents} />
      ) : (
        <Chip label={chip.label} dotColor={chip.dotColor} />
      )}
      {chip.caption && (
        <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
          {chip.caption}
        </Box>
      )}
    </Box>
  );
};

export default ApartmentCommercialCell;
