import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Card from "../../../components/Card/Card";
import { useQuery } from "@tanstack/react-query";
import Button from "../../../components/Button/Button";
import { theme } from "../../../constants/theme.constants";
import { useSessionUser } from "../../../store/session.store";
import { toTelephoneHref } from "../../../utilities/phone.utility";
import { SURFACE_DEPTHS } from "../../../constants/surface.constant";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { hasPermission } from "../../../utilities/permission.utility";
import { buildProjectTabPath } from "../../../utilities/route.utility";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { projectContactService } from "../../../services/project-contact.service";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";

interface IProjectOverviewDetailsProps {
  project: IApiProject;
  openEdit?: () => void;
  openPeople: () => void;
  openDrive?: () => void;
  engineer: string | null;
}

const ProjectOverviewDetails = ({
  project,
  engineer,
  openPeople,
  openDrive,
  openEdit,
}: IProjectOverviewDetailsProps) => {
  const customer = project.customer?.name ?? project.customerName;
  const user = useSessionUser();
  const canReadContacts = hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const contacts = useQuery({
    enabled: canReadContacts,
    queryKey: ["project-contacts", project.id],
    queryFn: () => projectContactService.list(project.id),
  });
  const contact = hasPermission(user, PERMISSIONS.CUSTOMERS_READ)
    ? project.customer?.primaryContact
    : null;
  const phone = contact?.phone ?? project.contactPhone;
  const parent = project.parentProject;
  const details: [string, ReactNode][] = [
    ["לקוח", customer],
    ["סוג", project.projectType?.name],
    ["מס׳ בפריוריטי", project.priorityId],
    ["כתובת", [project.address, project.addressCity].filter(Boolean).join(", ")],
    [
      "בניין",
      parent && (
        <Link to={buildProjectTabPath(parent.id, PROJECT_TABS.apartments.id)}>{parent.name}</Link>
      ),
    ],
    ["דירה", project.customerApartment],
    ["קומה", project.customerFloor],
    ["מהנדס/ת מטפל/ת", engineer ?? "טרם שויך"],
    ["הערות", project.notes],
    [
      "Drive",
      openDrive && (
        <Button size="compact" variant="neutral" text="פתיחת תיקיות" onClick={openDrive} />
      ),
    ],
  ];

  return (
    <Box sx={{ display: "grid", gap: 1.5, minWidth: 0 }}>
      <Card gap="8px" padding="12px" ariaLabel="פרטים" depth={SURFACE_DEPTHS.FLAT}>
        <Box
          sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}
        >
          <Box component="h3" sx={{ m: 0, fontSize: "1rem" }}>
            פרטים
          </Box>
          {openEdit && <Button text="עריכה" size="compact" variant="neutral" onClick={openEdit} />}
        </Box>
        <Box component="dl" sx={{ m: 0, display: "grid", gap: 0.75 }}>
          {details
            .filter(([, value]) => value != null && value !== "")
            .map(([label, value]) => (
              <Box key={label} sx={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 1 }}>
                <Box component="dt" sx={{ color: theme.palette.textMuted }}>
                  {label}
                </Box>
                <Box component="dd" sx={{ m: 0, overflowWrap: "anywhere", fontWeight: 600 }}>
                  {value}
                </Box>
              </Box>
            ))}
        </Box>
      </Card>
      <Card gap="8px" padding="12px" ariaLabel="אנשי קשר" depth={SURFACE_DEPTHS.FLAT}>
        <Box component="h3" sx={{ m: 0, fontSize: "1rem" }}>
          אנשי קשר
        </Box>
        {(contact ?? project.contactName) && (
          <Box sx={{ display: "grid", gap: 0.5 }}>
            <Box component="span">{contact?.name ?? project.contactName}</Box>
            {phone && (
              <Box component="a" href={toTelephoneHref(phone)}>
                <Box component="bdi">{phone}</Box>
              </Box>
            )}
          </Box>
        )}
        {contacts.data
          ?.filter(link => link.contactId !== contact?.id)
          .slice(0, 4)
          .map(({ contactId, contact: person, role }) => (
            <Box key={contactId} sx={{ display: "grid", gap: 0.25 }}>
              <Box component="strong">{person.name}</Box>
              {role && <Box sx={{ color: theme.palette.textMuted, fontSize: 12 }}>{role}</Box>}
              {person.phone && (
                <Box component="a" href={toTelephoneHref(person.phone)}>
                  <Box component="bdi">{person.phone}</Box>
                </Box>
              )}
            </Box>
          ))}
        <Button
          size="compact"
          onClick={openPeople}
          text="פתיחת אנשי קשר וצוות"
          variant={BUTTON_VARIANTS.NEUTRAL}
        />
      </Card>
    </Box>
  );
};

export default ProjectOverviewDetails;
