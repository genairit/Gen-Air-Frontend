import { Box, Typography } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import { useState, type FC, type RefObject } from "react";
import { generatePath, useNavigate } from "react-router-dom";
import { JENNY_ROLES } from "../../../constants/jenny.constant";
import { ROUTE_PATHS } from "../../../constants/routes.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { projectBoqService } from "../../../services/project-boq.service";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useThreadStyles } from "../../../components/Jenny/JennyThread.style";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import { AuthorizationContext } from "../../../managers/authorization-context.manager";
import { countMissingQuantities } from "../../../utilities/purchase-bill-draft.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import type { IPurchaseBillJennyDraft } from "../../../interfaces/project-boq.interface";
import JennyTypingIndicator from "../../../components/Jenny/components/JennyTypingIndicator";
import {
  PURCHASE_BILL_JENNY_COPY,
  PURCHASE_BILL_QUERY_KEYS,
} from "../../../constants/project-boq.constant";

interface IPurchaseBillJennyProps {
  titleId: string;
  projectId: string;
  onClose: () => void;
  projectName: string;
  isFullScreen: boolean;
  inputRef: RefObject<HTMLElement | null>;
}

const draftNotes = (draft: IPurchaseBillJennyDraft): string[] => {
  const missing = countMissingQuantities(draft.lines);
  const unmapped = draft.unmappedCatalogueItems.join(", ");

  return [
    missing > 0 ? PURCHASE_BILL_JENNY_COPY.MISSING_QUANTITIES(missing) : null,
    unmapped ? PURCHASE_BILL_JENNY_COPY.UNMAPPED(unmapped) : null,
  ].filter((note): note is string => note !== null);
};

const BoardPurchaseJenny: FC<IPurchaseBillJennyProps> = ({
  titleId,
  isFullScreen,
  inputRef,
  onClose,
  projectId,
  projectName,
}) => {
  const styles = usePageStyles();
  const threadStyles = useThreadStyles();
  const navigate = useNavigate();
  const client = useQueryClient();
  const bill = useQuery({
    queryKey: PURCHASE_BILL_QUERY_KEYS.BILL(projectId),
    queryFn: () => projectBoqService.get(projectId),
    staleTime: 0,
  });
  const [declined, setDeclined] = useState(false);
  const fill = useMutation({
    mutationFn: async ({ id, revision }: { id: string | null; revision: number }) => {
      const authorization = new AuthorizationContext();
      const draft = await projectBoqService.jennyDraft(projectId);
      authorization.assertCurrent();
      return { id, revision, draft, authorization };
    },
  });
  const assistantBubble = threadStyles.bubble(JENNY_ROLES.ASSISTANT);
  const awaitingAnswer = !declined && fill.isIdle;

  const restart = (): void => {
    setDeclined(false);
    fill.reset();
  };

  const generate = (): void => {
    if (bill.data) fill.mutate({ id: bill.data.id, revision: bill.data.revision });
  };

  const openEditor = (): void => {
    if (!fill.data?.authorization.isCurrent()) return;
    const route = generatePath(ROUTE_PATHS.PROJECT_BOQ, { projectId });
    if (!fill.data.draft.lines.length) {
      void navigate(route);
      return;
    }
    const ticket = CommandIdentityManager.create();
    client.setQueryData(PURCHASE_BILL_QUERY_KEYS.JENNY_DRAFT(projectId, ticket), fill.data);
    void navigate(route, { state: { purchaseJennyTicket: ticket } });
  };

  return (
    <>
      <JennyHeader
        onClose={onClose}
        titleId={titleId}
        onNewChat={restart}
        contextLabel={projectName}
        isFullScreen={isFullScreen}
        hasMessages={!awaitingAnswer}
        canStartNewChat={!awaitingAnswer && !fill.isPending}
        subtitlePrefix={`${PURCHASE_BILL_JENNY_COPY.CONTEXT} · `}
      />
      <Box sx={threadStyles.thread}>
        <Box sx={styles.stack({ gap: "12px" })}>
          <Typography tabIndex={-1} ref={inputRef} sx={assistantBubble}>
            {PURCHASE_BILL_JENNY_COPY.QUESTION}
          </Typography>
          {awaitingAnswer && Boolean(bill.data?.lines.length) && (
            <Typography role="note" sx={assistantBubble}>
              {PURCHASE_BILL_JENNY_COPY.REPLACE_WARNING}
            </Typography>
          )}
          {awaitingAnswer && bill.isSuccess && !bill.isFetching && (
            <Box sx={styles.row({ gap: "8px" })}>
              <Button onClick={generate} text={PURCHASE_BILL_JENNY_COPY.ACCEPT} />
              <Button
                onClick={() => setDeclined(true)}
                variant={BUTTON_VARIANTS.SECONDARY}
                text={PURCHASE_BILL_JENNY_COPY.DECLINE}
              />
            </Box>
          )}
          {awaitingAnswer && bill.isFetching && (
            <Typography role="status">{PURCHASE_BILL_JENNY_COPY.LOADING}</Typography>
          )}
          {awaitingAnswer && bill.isError && (
            <>
              <InlineError message={getApiErrorMessage(bill.error)} />
              <Button onClick={() => void bill.refetch()} text={PURCHASE_BILL_JENNY_COPY.RETRY} />
            </>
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
                {fill.data.draft.message}
              </Typography>
              {draftNotes(fill.data.draft).map(note => (
                <Typography key={note} sx={assistantBubble}>
                  {note}
                </Typography>
              ))}
              <Button onClick={openEditor} text={PURCHASE_BILL_JENNY_COPY.OPEN_EDITOR} />
            </>
          )}
          {fill.isError && (
            <>
              <InlineError message={getApiErrorMessage(fill.error)} />
              <Button onClick={generate} text={PURCHASE_BILL_JENNY_COPY.RETRY} />
            </>
          )}
        </Box>
      </Box>
    </>
  );
};

export default BoardPurchaseJenny;
