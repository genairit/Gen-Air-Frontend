import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Box, ButtonBase } from "@mui/material";
import Card from "../../../components/Card/Card";
import { useQuery } from "@tanstack/react-query";
import Icon from "../../../components/Icon/Icon";
import { theme } from "../../../constants/theme.constants";
import { useSessionUser } from "../../../store/session.store";
import { ICON_NAMES } from "../../../constants/icon.constant";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import { QUERY_KEYS } from "../../../constants/query-key.constant";
import { toTelephoneHref } from "../../../utilities/phone.utility";
import { SURFACE_DEPTHS } from "../../../constants/surface.constant";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { hasPermission } from "../../../utilities/permission.utility";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { ELLIPSIS_TEXT, VISUALLY_HIDDEN } from "../../../styles/templates.style";
import { projectContactService } from "../../../services/project-contact.service";
import { buildCustomerPath, buildProjectTabPath } from "../../../utilities/route.utility";

interface IProjectOverviewDetailsProps {
  project: IApiProject;
  openPeople: () => void;
  openDrive?: () => void;
  engineer: string | null;
}

const divider = `1px solid ${theme.glass.border}`;
const heading = { m: 0, fontSize: 14, fontWeight: 700 };
const inlineAction = {
  fontSize: 12,
  minHeight: 30,
  color: theme.palette.link,
  fontWeight: 600,
  "&:hover": { textDecoration: "underline" },
  "&.Mui-focusVisible": { outline: `2px solid ${theme.palette.primary}`, outlineOffset: 2 },
  "@media (pointer: coarse)": { minHeight: 44 },
};
const sectionHeader = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 0.5,
};
const line = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: 0.75,
};
const labelStyle = { fontSize: 12, color: theme.palette.textMuted, flexShrink: 0 };
const valueStyle = { ...ELLIPSIS_TEXT, minWidth: 0, fontSize: 13, m: 0, fontWeight: 500 };

const customerCard = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: "10px",
  padding: "8px 10px",
  minHeight: 48,
  width: "100%",
  textAlign: "start",
  border: divider,
  borderRadius: theme.radius.badge,
  backgroundColor: theme.palette.surface,
  color: theme.palette.textBody,
  textDecoration: "none",
};
const customerCardLink = {
  ...customerCard,
  "&:hover": {
    backgroundColor: theme.palette.surfaceHover,
    borderColor: theme.palette.airBlueOutline,
  },
  "&.Mui-focusVisible": { outline: `2px solid ${theme.palette.primary}`, outlineOffset: 2 },
};

const ProjectOverviewDetails = ({
  project,
  engineer,
  openPeople,
  openDrive,
}: IProjectOverviewDetailsProps) => {
  const user = useSessionUser();
  const contacts = useQuery({
    enabled: hasPermission(user, PERMISSIONS.PROJECTS_READ),
    queryKey: QUERY_KEYS.projectContacts(project.id),
    queryFn: () => projectContactService.list(project.id),
  });
  const canReadCustomer = hasPermission(user, PERMISSIONS.CUSTOMERS_READ);
  const primary = canReadCustomer ? project.customer?.primaryContact : null;
  const parent = project.parentProject;
  const customer = project.customer?.name ?? project.customerName;
  const customerLink =
    canReadCustomer && project.customerId && customer
      ? buildCustomerPath(project.customerId)
      : null;
  const customerCardContent = customer && (
    <>
      <Icon size={20} name={ICON_NAMES.CUSTOMER} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          aria-hidden
          component="span"
          sx={{ display: "block", fontSize: 11, color: theme.palette.textMuted }}
        >
          לקוח
        </Box>
        <Box component="strong" sx={{ ...ELLIPSIS_TEXT, display: "block", fontSize: 13 }}>
          {customer}
        </Box>
      </Box>
    </>
  );
  const address = [...new Set([project.address, project.addressCity].filter(Boolean))].join(", ");
  const details: { label: string; value: ReactNode; full?: string }[] = [
    { label: "סוג", value: project.projectType?.name },
    { label: "כתובת", value: address },
    { label: "מס׳ בפריוריטי", value: project.priorityId },
    {
      label: "בניין",
      full: parent?.name,
      value: parent && (
        <Link to={buildProjectTabPath(parent.id, PROJECT_TABS.apartments.id)}>{parent.name}</Link>
      ),
    },
    {
      label: "דירה",
      value: [
        project.customerFloor != null && `קומה ${project.customerFloor}`,
        project.customerApartment,
      ]
        .filter(Boolean)
        .join(" · "),
    },
    { label: "בטיפול", value: engineer ?? "טרם שויך" },
  ];

  const contactRows = [
    {
      id: primary?.id ?? "project-contact",
      name: primary?.name ?? project.contactName,
      phone: primary?.phone ?? project.contactPhone,
    },
    ...(contacts.data ?? [])
      .filter(link => link.contactId !== primary?.id)
      .map(({ contactId, contact }) => ({
        id: contactId,
        name: contact.name,
        phone: contact.phone,
      })),
  ]
    .filter(({ name, phone }) => name || phone)
    .slice(0, 3);

  return (
    <Card gap="12px" padding="12px 14px" depth={SURFACE_DEPTHS.FLAT}>
      <Box aria-label="פרטים" component="section">
        <Box sx={sectionHeader}>
          <Box sx={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "2px 8px" }}>
            <Box sx={heading} component="h3">
              פרטים
            </Box>
            {!project.parentProjectId && (
              <Box
                component="bdi"
                sx={{ fontSize: 11, color: theme.palette.textMuted, fontFamily: theme.font.mono }}
              >
                {project.code}
              </Box>
            )}
          </Box>
          {openDrive && (
            <ButtonBase sx={inlineAction} onClick={openDrive}>
              פתיחת תיקיות
            </ButtonBase>
          )}
        </Box>
        <Box sx={{ m: 0 }} component="dl">
          {customer && (
            <Box sx={{ py: "8px" }}>
              <Box component="dt" sx={VISUALLY_HIDDEN}>
                לקוח
              </Box>
              <Box sx={{ m: 0 }} component="dd">
                {customerLink ? (
                  <ButtonBase
                    component={Link}
                    to={customerLink}
                    sx={customerCardLink}
                    aria-label={`פתיחת כרטיס לקוח · ${customer}`}
                  >
                    {customerCardContent}
                    <ChevronLeftIcon
                      aria-hidden="true"
                      sx={{ fontSize: 17, color: theme.palette.link }}
                    />
                  </ButtonBase>
                ) : (
                  <Box sx={customerCard}>{customerCardContent}</Box>
                )}
              </Box>
            </Box>
          )}
          {details
            .filter(({ value }) => value != null && value !== "")
            .map(({ label, value, full }) => (
              <Box
                key={label}
                sx={{ ...line, py: "6px", borderBlockEnd: divider, "&:last-child": { border: 0 } }}
              >
                <Box component="dt" sx={labelStyle}>
                  {label}
                </Box>
                <Box
                  component="dd"
                  sx={valueStyle}
                  title={full ?? (typeof value === "string" ? value : undefined)}
                >
                  {value}
                </Box>
              </Box>
            ))}
        </Box>
        {project.notes && (
          <Box component="details" sx={{ borderBlockStart: divider, mt: "2px", pt: "5px" }}>
            <Box
              component="summary"
              sx={{ fontSize: 12, color: theme.palette.link, cursor: "pointer" }}
            >
              הערות
            </Box>
            <Box sx={{ fontSize: 13, pt: "4px", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {project.notes}
            </Box>
          </Box>
        )}
      </Box>
      <Box component="section" aria-label="אנשי קשר" sx={{ borderBlockStart: divider, pt: "4px" }}>
        <Box sx={sectionHeader}>
          <Box sx={heading} component="h3">
            אנשי קשר
          </Box>
          <ButtonBase sx={inlineAction} onClick={openPeople} aria-label="פתיחת אנשי קשר וצוות">
            כל אנשי הקשר
          </ButtonBase>
        </Box>
        {contactRows.map(({ id, name, phone }) => (
          <Box key={id} sx={{ ...line, py: "3px" }}>
            <Box sx={valueStyle} title={name ?? undefined}>
              {name}
            </Box>
            {phone && (
              <Box
                component="a"
                href={toTelephoneHref(phone)}
                sx={{ fontSize: 12, flexShrink: 0, color: theme.palette.link }}
              >
                <Box dir="ltr" component="bdi">
                  {phone}
                </Box>
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Card>
  );
};

export default ProjectOverviewDetails;
