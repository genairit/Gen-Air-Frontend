import {
  buildProjectPath,
  buildCustomerPath,
  buildApartmentPath,
} from "../../utilities/route.utility";

import { Link } from "react-router-dom";
import { Box, Menu, MenuItem, Tooltip } from "@mui/material";
import { ELLIPSIS_TEXT } from "../../styles/templates.style";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import type { IDirectoryContact } from "../../interfaces/customer-contact.interface";

export default function ContactUsage({ contact }: { contact: IDirectoryContact }) {
  const container = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLSpanElement>(null);
  const [clipped, setClipped] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const links = [
    ...(contact.customer
      ? [{ name: contact.customer.name, to: buildCustomerPath(contact.customer.id) }]
      : []),
    ...contact.projects.map(project => ({
      name: project.name,
      to: project.parentProjectId
        ? buildApartmentPath(project.parentProjectId, project.id)
        : buildProjectPath(project.id),
    })),
  ];
  useLayoutEffect(() => {
    const cell = container.current;
    const list = content.current;
    if (!cell || !list) {
      setAnchor(null);
      return;
    }
    const measure = () => {
      const overflows = list.getBoundingClientRect().width > cell.getBoundingClientRect().width;
      setClipped(overflows);
      if (!overflows) setAnchor(null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(cell);
    observer.observe(list);
    return () => observer.disconnect();
  }, [links.length]);

  if (!links.length) return <>—</>;
  const summary = links.map(link => link.name).join(", ");
  return (
    <Box ref={container} sx={{ position: "relative", ...ELLIPSIS_TEXT }}>
      <Box
        ref={content}
        component="span"
        aria-hidden={clipped}
        sx={{
          display: "inline-block",
          visibility: clipped ? "hidden" : "visible",
          "& a": {
            color: "inherit",
            textDecoration: "none",
            "&:hover, &:focus-visible": { textDecoration: "underline" },
          },
        }}
      >
        {clipped
          ? summary
          : links.map(({ name, to }, index) => (
              <Fragment key={to}>
                {index > 0 && ", "}
                <Link to={to}>{name}</Link>
              </Fragment>
            ))}
      </Box>
      {clipped && (
        <>
          <Tooltip
            title={summary}
            disableHoverListener={Boolean(anchor)}
            disableFocusListener={Boolean(anchor)}
          >
            <Box
              type="button"
              component="button"
              aria-label={summary}
              aria-haspopup="menu"
              aria-expanded={Boolean(anchor)}
              onClick={event => setAnchor(event.currentTarget)}
              sx={{
                ...ELLIPSIS_TEXT,
                position: "absolute",
                inset: 0,
                width: "100%",
                font: "inherit",
                color: "inherit",
                backgroundColor: "transparent",
                textAlign: "start",
                cursor: "pointer",
                border: 0,
                padding: 0,
                "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: "-2px" },
              }}
            >
              {summary}
            </Box>
          </Tooltip>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
            slotProps={{ list: { "aria-label": summary } }}
          >
            {links.map(({ name, to }) => (
              <MenuItem
                to={to}
                key={to}
                component={Link}
                onClick={() => setAnchor(null)}
                sx={{ whiteSpace: "normal", overflowWrap: "anywhere" }}
              >
                {name}
              </MenuItem>
            ))}
          </Menu>
        </>
      )}
    </Box>
  );
}
