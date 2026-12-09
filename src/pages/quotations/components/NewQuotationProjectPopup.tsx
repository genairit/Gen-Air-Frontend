import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { useProjectPagesQuery } from "../../../hooks/queries/project.query";
import { NEW_QUOTATION_POPUP_COPY } from "../../../constants/quotation-list.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { buildProjectQuotationCreatePath } from "../../../constants/navigation.constant";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface INewQuotationProjectPopupProps {
  onClose: () => void;
}

/** A quote always belongs to a file: pick it here (by name, code, address or customer), then the usual create page opens. */
const NewQuotationProjectPopup: FC<INewQuotationProjectPopupProps> = ({ onClose }) => {
  const styles = usePageStyles();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const query = useProjectPagesQuery({
    managerId: null,
    stageId: null,
    archived: false,
    search: debounced,
    projectTypeId: null,
  });
  const projects = query.data?.pages.flatMap(page => page.items) ?? [];

  return (
    <GenericPopup
      open
      onClose={onClose}
      title={NEW_QUOTATION_POPUP_COPY.TITLE}
      buttons={{ primary: { text: NEW_QUOTATION_POPUP_COPY.CANCEL, onClick: onClose } }}
      content={
        <Box sx={styles.stack({ gap: "10px" })}>
          <TextField
            value={search}
            onChange={setSearch}
            type={FIELD_TYPES.SEARCH}
            placeholder={NEW_QUOTATION_POPUP_COPY.SEARCH}
          />
          {query.isSuccess && projects.length === 0 && (
            <Box component="span" sx={styles.caption}>
              {NEW_QUOTATION_POPUP_COPY.EMPTY}
            </Box>
          )}
          {projects.slice(0, 12).map(project => (
            <Button
              key={project.id}
              variant={BUTTON_VARIANTS.NEUTRAL}
              text={[project.name, project.linkedCustomerName].filter(Boolean).join(" · ")}
              onClick={() => navigate(buildProjectQuotationCreatePath(project.id))}
            />
          ))}
        </Box>
      }
    />
  );
};

export default NewQuotationProjectPopup;
