import { Box, Typography } from "@mui/material";
import { usePageStyles } from "../../page.style";
import { useRef, useState, type FC } from "react";
import { useMutation } from "@tanstack/react-query";
import Button from "../../../components/Button/Button";
import { JENNY_ROLES } from "../../../constants/jenny.constant";
import { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { projectBoqService } from "../../../services/project-boq.service";
import JennyDialog from "../../../components/Jenny/components/JennyDialog";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { useThreadStyles } from "../../../components/Jenny/JennyThread.style";
import { PURCHASE_BILL_JENNY_COPY } from "../../../constants/project-boq.constant";
import { countMissingQuantities } from "../../../utilities/purchase-bill-draft.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import type { IPurchaseBillJennyDraft } from "../../../interfaces/project-boq.interface";
import JennyTypingIndicator from "../../../components/Jenny/components/JennyTypingIndicator";

interface IPurchaseBillJennyProps {
  hasLines: boolean;
  projectId: string;
  projectName: string;
  onFill: (draft: IPurchaseBillJennyDraft) => void;
}

const draftNotes = (draft: IPurchaseBillJennyDraft): string[] => {
  const missing = countMissingQuantities(draft.lines);
  const unmapped = draft.unmappedCatalogueItems.join(", ");

  return [
    missing > 0 ? PURCHASE_BILL_JENNY_COPY.MISSING_QUANTITIES(missing) : null,
    unmapped ? PURCHASE_BILL_JENNY_COPY.UNMAPPED(unmapped) : null,
  ].filter((note): note is string => note !== null);
};

const PurchaseBillJenny: FC<IPurchaseBillJennyProps> = ({
  hasLines,
  projectId,
  projectName,
  onFill,
}) => {
  const styles = usePageStyles();
  const threadStyles = useThreadStyles();
  const inputRef = useRef<HTMLElement | null>(null);
  const dialog = useJennyDialog();
  const [declined, setDeclined] = useState(false);
  const fill = useMutation({
    mutationFn: () => projectBoqService.jennyDraft(projectId),
    onSuccess: onFill,
  });
  const assistantBubble = threadStyles.bubble(JENNY_ROLES.ASSISTANT);
  const awaitingAnswer = !declined && fill.isIdle;

  const restart = (): void => {
    setDeclined(false);
    fill.reset();
  };

  return (
    <JennyDialog dialog={dialog} inputRef={inputRef}>
      <JennyHeader
        onNewChat={restart}
        onClose={dialog.close}
        titleId={dialog.titleId}
        contextLabel={projectName}
        hasMessages={!awaitingAnswer}
        isFullScreen={dialog.isMobile}
        canStartNewChat={!awaitingAnswer && !fill.isPending}
        subtitlePrefix={`${PURCHASE_BILL_JENNY_COPY.CONTEXT} · `}
      />
      <Box sx={threadStyles.thread}>
        <Box sx={styles.stack({ gap: "12px" })}>
          <Typography tabIndex={-1} ref={inputRef} sx={assistantBubble}>
            {PURCHASE_BILL_JENNY_COPY.QUESTION}
          </Typography>
          {awaitingAnswer && hasLines && (
            <Typography role="note" sx={assistantBubble}>
              {PURCHASE_BILL_JENNY_COPY.REPLACE_WARNING}
            </Typography>
          )}
          {awaitingAnswer && (
            <Box sx={styles.row({ gap: "8px" })}>
              <Button onClick={() => fill.mutate()} text={PURCHASE_BILL_JENNY_COPY.ACCEPT} />
              <Button
                onClick={() => setDeclined(true)}
                variant={BUTTON_VARIANTS.SECONDARY}
                text={PURCHASE_BILL_JENNY_COPY.DECLINE}
              />
            </Box>
          )}
          {declined && (
            <Typography role="status" sx={assistantBubble}>
              {PURCHASE_BILL_JENNY_COPY.DECLINED}
            </Typography>
          )}
          {fill.isPending && (
            <>
              <Typography role="status" sx={assistantBubble}>
                {PURCHASE_BILL_JENNY_COPY.WORKING}
              </Typography>
              <JennyTypingIndicator />
            </>
          )}
          {fill.isSuccess && (
            <>
              <Typography role="status" sx={assistantBubble}>
                {fill.data.message}
              </Typography>
              {draftNotes(fill.data).map(note => (
                <Typography key={note} sx={assistantBubble}>
                  {note}
                </Typography>
              ))}
              <Button onClick={dialog.close} text={PURCHASE_BILL_JENNY_COPY.CLOSE} />
            </>
          )}
          {fill.isError && (
            <>
              <InlineError message={getApiErrorMessage(fill.error)} />
              <Button onClick={() => fill.mutate()} text={PURCHASE_BILL_JENNY_COPY.RETRY} />
            </>
          )}
        </Box>
      </Box>
    </JennyDialog>
  );
};

export default PurchaseBillJenny;
