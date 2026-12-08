import {
  planRoomUnits,
  withRoomUnits,
  parseRoomLines,
} from "../../../utilities/quotation-room-wizard.utility";

import {
  ROOM_WIZARD_COPY,
  ROOM_WIZARD_CATALOGUE_LIMIT,
} from "../../../constants/quotation-room-wizard.constant";

import { Box } from "@mui/material";
import Button from "./QuotationButton";
import { type FC, useState } from "react";
import styles from "../quotation.module.css";
import Card from "../../../components/Card/Card";
import TextField from "../../../components/TextField/TextField";
import SelectField from "../../../components/SelectField/SelectField";
import InlineError from "../../../components/InlineError/InlineError";
import { useQuotationCatalogueQuery } from "../../../hooks/queries/quotation.query";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { EQUIPMENT_ROLE, QUOTATION_SYSTEM } from "../../../constants/quotation.constant";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IQuotation, IQuotationSection } from "../../../interfaces/quotation.interface";

interface IQuotationRoomWizardProps {
  disabled: boolean;
  quotation: IQuotation;
  onChange: (quotation: IQuotation) => void;
}

const isSystemSection = (section: IQuotationSection) =>
  section.systemType !== QUOTATION_SYSTEM.GENERAL && Boolean(section.brand);

const QuotationRoomWizard: FC<IQuotationRoomWizardProps> = ({ quotation, disabled, onChange }) => {
  const sections = quotation.sections.filter(isSystemSection);
  const [sectionId, setSectionId] = useState("");
  const [text, setText] = useState("");
  const section = sections.find(candidate => candidate.id === sectionId) ?? sections[0] ?? null;
  const rooms = parseRoomLines(text);
  const catalogue = useQuotationCatalogueQuery(
    {
      brand: section?.brand ?? "",
      systemType: section?.systemType ?? "",
      limit: ROOM_WIZARD_CATALOGUE_LIMIT,
      equipmentRole: EQUIPMENT_ROLE.INDOOR,
    },
    Boolean(section) && rooms.length > 0,
  );
  const plan = planRoomUnits(rooms, catalogue.data ?? []);

  if (!section) return null;

  return (
    <Card>
      <Box component="h2">{ROOM_WIZARD_COPY.TITLE}</Box>
      <Box component="p" className={styles.muted}>
        {ROOM_WIZARD_COPY.SUBTITLE}
      </Box>
      <SelectField
        value={section.id}
        disabled={disabled}
        title={ROOM_WIZARD_COPY.SECTION}
        ariaLabel={ROOM_WIZARD_COPY.SECTION}
        onChange={event => setSectionId(event.target.value)}
        items={sections.map(candidate => ({ value: candidate.id, label: candidate.title }))}
      />
      <TextField
        multiline
        value={text}
        onChange={setText}
        disabled={disabled}
        type={FIELD_TYPES.TEXT}
        validator={validateFreeText}
        title={ROOM_WIZARD_COPY.ROOMS}
        infoText={ROOM_WIZARD_COPY.ROOMS_HINT}
      />
      {catalogue.isError && <InlineError message={ROOM_WIZARD_COPY.LOAD_ERROR} />}
      {plan.lines.length > 0 && (
        <Box component="div" className={styles.row}>
          <Box component="b">{ROOM_WIZARD_COPY.PREVIEW}</Box>
          {plan.lines.map(line => (
            <Box component="span" key={line.item.id}>
              {line.quantity} × {line.item.sku} ({line.item.capacityBtu} BTU) ·{" "}
              {ROOM_WIZARD_COPY.MADE_OF}: {line.rooms.join(", ")}
            </Box>
          ))}
        </Box>
      )}
      {plan.unmatched.length > 0 && (
        <InlineError message={`${ROOM_WIZARD_COPY.NO_UNIT} ${plan.unmatched.join(", ")}`} />
      )}
      <Button
        text={ROOM_WIZARD_COPY.ADD}
        disabled={disabled || plan.lines.length === 0}
        onClick={() => {
          onChange(withRoomUnits(quotation, section.id, plan));
          setText("");
        }}
      />
    </Card>
  );
};
export default QuotationRoomWizard;
