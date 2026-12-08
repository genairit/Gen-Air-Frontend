import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import Chip from "../../../../components/Chip/Chip";
import Button from "../../../../components/Button/Button";
import { theme } from "../../../../constants/theme.constants";
import { TASK_STATUSES } from "../../../../constants/task.constant";
import { useTasksQuery } from "../../../../hooks/queries/task.query";
import { APARTMENT_COLUMN_STYLES } from "./columns/apartment-columns.style";
import { buildEditApartmentPath } from "../../../../utilities/route.utility";
import { APARTMENT_ROW_COPY } from "../../../../constants/apartment.constant";
import { findStage, hasTamaNote } from "../../../../utilities/apartment.utility";
import { getOrderAmount } from "../../../../utilities/apartment-commercial-cell.utility";
import type { IApiProject, IApiProjectStage } from "../../../../interfaces/api.interface";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";

interface IApartmentExpandedPanelProps {
  apartment: IApiProject;
  stages: IApiProjectStage[];
  onOpen: (apartment: IApiProject) => void;
}

interface IFieldProps {
  label: string;
  children: ReactNode;
}

const Field: FC<IFieldProps> = ({ label, children }) => (
  <Box sx={{ ...APARTMENT_COLUMN_STYLES.cell, gap: "6px", minWidth: 140 }}>
    <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
      {label}
    </Box>
    <Box sx={{ fontSize: 14, minWidth: 0 }}>{children}</Box>
  </Box>
);

const Muted: FC<{ text: string }> = ({ text }) => (
  <Box component="span" sx={APARTMENT_COLUMN_STYLES.mutedText}>
    {text}
  </Box>
);

const Link: FC<{ href: string; text: string }> = ({ href, text }) => (
  <Box
    dir="ltr"
    href={href}
    component="a"
    sx={{ color: theme.button.primary, textDecoration: "none" }}
  >
    {text}
  </Box>
);

const SECTION_STYLE = {
  paddingBlock: "16px",
  alignItems: "flex-start",
  borderBlockStart: `1px solid ${theme.palette.airBlueOutline}`,
} as const;

const ApartmentExpandedPanel: FC<IApartmentExpandedPanelProps> = ({
  stages,
  apartment,
  onOpen,
}) => {
  const stage = findStage(stages, apartment.stageId);
  const orderAmount = getOrderAmount(apartment.commercial);
  const navigate = useNavigate();
  const tasksQuery = useTasksQuery({ projectId: apartment.id });
  const openTasks = (tasksQuery.data?.pages.flatMap(page => page.items) ?? []).filter(
    task => task.status !== TASK_STATUSES.COMPLETED,
  ).length;
  const contact = [apartment.contactName, apartment.contactRole].filter(Boolean).join(" · ");

  return (
    <Box sx={{ display: "flex", flexDirection: "column" }}>
      <Box sx={{ ...SECTION_STYLE, gap: "24px", display: "flex", flexWrap: "wrap" }}>
        <Field label={APARTMENT_ROW_COPY.OPEN_FILE_TITLE}>
          <Button
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => onOpen(apartment)}
            text={APARTMENT_ROW_COPY.OPEN_FILE}
          />
        </Field>
        <Field label={APARTMENT_ROW_COPY.STATUS}>
          <Box sx={{ gap: "6px", display: "flex", flexWrap: "wrap", alignItems: "center" }}>
            <Chip
              label={stage?.name ?? APARTMENT_ROW_COPY.EMPTY}
              dotColor={stage?.color ?? theme.palette.statusGray}
            />
            {hasTamaNote(apartment.notes) && <Chip label={APARTMENT_ROW_COPY.TAMA} />}
          </Box>
        </Field>
        {apartment.parentProjectId && (
          <Field label={APARTMENT_ROW_COPY.EDIT_TITLE}>
            <Button
              text={APARTMENT_ROW_COPY.EDIT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() =>
                navigate(buildEditApartmentPath(apartment.parentProjectId ?? "", apartment.id))
              }
            />
          </Field>
        )}
        <Field label={APARTMENT_ROW_COPY.TASKS}>
          {tasksQuery.isSuccess && openTasks === 0 ? (
            <Muted text={APARTMENT_ROW_COPY.NO_TASKS} />
          ) : (
            <Box component="b">
              {tasksQuery.isSuccess ? `${openTasks} ${APARTMENT_ROW_COPY.OPEN_TASKS}` : "…"}
            </Box>
          )}
        </Field>
        <Field label={APARTMENT_ROW_COPY.CUSTOMER}>
          {apartment.customerName ? (
            <Box sx={APARTMENT_COLUMN_STYLES.cell}>
              <Box component="b">{apartment.customerName}</Box>
              {apartment.customerPhone ? (
                <Link text={apartment.customerPhone} href={`tel:${apartment.customerPhone}`} />
              ) : (
                <Muted text={APARTMENT_ROW_COPY.NO_PHONE} />
              )}
              {apartment.customerEmail ? (
                <Link text={apartment.customerEmail} href={`mailto:${apartment.customerEmail}`} />
              ) : (
                <Muted text={APARTMENT_ROW_COPY.NO_EMAIL} />
              )}
            </Box>
          ) : (
            APARTMENT_ROW_COPY.EMPTY
          )}
        </Field>
        <Field label={APARTMENT_ROW_COPY.CONTACT}>
          {contact ? (
            <Box sx={APARTMENT_COLUMN_STYLES.cell}>
              <Box component="b">{contact}</Box>
              {apartment.contactPhone && (
                <Link text={apartment.contactPhone} href={`tel:${apartment.contactPhone}`} />
              )}
            </Box>
          ) : (
            APARTMENT_ROW_COPY.EMPTY
          )}
        </Field>
        <Field label={APARTMENT_ROW_COPY.CREDIT}>
          {apartment.apartmentCredit ? (
            <Box dir="ltr" component="b">
              {apartment.apartmentCredit}
            </Box>
          ) : (
            APARTMENT_ROW_COPY.EMPTY
          )}
        </Field>
        {orderAmount && (
          <Field label={APARTMENT_ROW_COPY.ORDER_AMOUNT}>
            <Box sx={APARTMENT_COLUMN_STYLES.cell}>
              <Box dir="ltr" component="b">
                {orderAmount}
              </Box>
              <Box component="span" sx={APARTMENT_COLUMN_STYLES.caption}>
                {APARTMENT_ROW_COPY.ORDER_AMOUNT_HINT}
              </Box>
            </Box>
          </Field>
        )}
        <Field label={APARTMENT_ROW_COPY.DRIVE_FOLDER}>
          {apartment.driveFolderLinked ? (
            APARTMENT_ROW_COPY.DRIVE_LINKED
          ) : (
            <Muted text={APARTMENT_ROW_COPY.NO_DRIVE_FOLDER} />
          )}
        </Field>
        {apartment.waitingReason && (
          <Field label={APARTMENT_ROW_COPY.WAITING_REASON}>{apartment.waitingReason}</Field>
        )}
      </Box>
      <Box sx={SECTION_STYLE}>
        <Field label={APARTMENT_ROW_COPY.NOTES}>
          {apartment.notes ? (
            <Box sx={{ whiteSpace: "pre-wrap", maxWidth: 360 }}>{apartment.notes}</Box>
          ) : (
            <Muted text={APARTMENT_ROW_COPY.NO_NOTES} />
          )}
        </Field>
      </Box>
    </Box>
  );
};

export default ApartmentExpandedPanel;
