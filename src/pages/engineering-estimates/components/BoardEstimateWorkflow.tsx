import {
  useEstimateQuery,
  useCreateEstimate,
  useEstimatesQuery,
} from "../../../hooks/engineering-estimate.hook";

import {
  ESTIMATE_STATUS_LABELS,
  ESTIMATE_NAME_MAX_LENGTH,
} from "../../../constants/engineering-estimate.constant";

import { useRef, useState } from "react";
import type { FC, RefObject } from "react";
import EstimateGuide from "./EstimateGuide";
import { useNavigate } from "react-router-dom";
import { Box, Typography } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import { useElementFocus } from "../../../hooks/element-focus.hook";
import { formatRelativeTime } from "../../../utilities/date.utility";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { useThreadStyles } from "../../../components/Jenny/JennyThread.style";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { buildEstimateDetailPath } from "../../../utilities/engineering-estimate.utility";

interface IBoardEstimateProps {
  titleId: string;
  projectId: string;
  canBrowse: boolean;
  projectName: string;
  onClose: () => void;
  isFullScreen: boolean;
  initialEstimateId?: string;
  inputRef: RefObject<HTMLElement | null>;
}

interface IEstimateSelectionProps extends IBoardEstimateProps {
  onSelect: (id: string) => void;
}

const EstimateSelection: FC<IEstimateSelectionProps> = ({
  projectId,
  projectName,
  titleId,
  isFullScreen,
  inputRef,
  onSelect,
  onClose,
}) => {
  const page = usePageStyles();
  const styles = useThreadStyles();
  const estimates = useEstimatesQuery(projectId);
  const create = useCreateEstimate();
  const submitting = useRef(false);
  const request = useRef<{ id: string; name: string } | null>(null);
  const [name, setName] = useState("");
  useElementFocus(inputRef, true);
  const rows = estimates.data?.pages.flatMap(batch => batch.items) ?? [];
  const start = (): void => {
    const trimmed = name.trim();
    if (!trimmed || submitting.current) return;
    if (request.current?.name !== trimmed) {
      request.current = { name: trimmed, id: CommandIdentityManager.create() };
    }
    submitting.current = true;
    create.mutate(
      { name: trimmed, projectId, requestId: request.current.id },
      {
        onSuccess: created => onSelect(created.id),
        onSettled: () => {
          submitting.current = false;
        },
      },
    );
  };
  return (
    <>
      <JennyHeader
        titleId={titleId}
        onClose={onClose}
        onNewChat={onClose}
        hasMessages={false}
        canStartNewChat={false}
        contextLabel={projectName}
        isFullScreen={isFullScreen}
        subtitlePrefix="כתבי כמויות · "
      />
      <Box sx={styles.thread}>
        <Box sx={page.stack({ gap: "12px" })}>
          <Box
            component="form"
            sx={page.stack({ gap: "8px" })}
            onSubmit={event => {
              event.preventDefault();
              start();
            }}
          >
            <TextField
              value={name}
              onChange={setName}
              inputRef={inputRef}
              title="שם כתב הכמויות"
              type={FIELD_TYPES.TEXT}
              disabled={create.isPending}
              maxLength={ESTIMATE_NAME_MAX_LENGTH}
            />
            <Button
              type="submit"
              text="יצירת טיוטה"
              isLoading={create.isPending}
              disabled={!name.trim() || create.isPending}
            />
            {create.isError && <InlineError message={getApiErrorMessage(create.error)} />}
          </Box>
          {estimates.isPending && <LoadingState label="טוענת כתבי כמויות…" />}
          {estimates.isError && (
            <>
              <InlineError message={getApiErrorMessage(estimates.error)} />
              <Button
                text="טעינה מחדש"
                variant={BUTTON_VARIANTS.SECONDARY}
                onClick={() => void estimates.refetch()}
              />
            </>
          )}
          {rows.length > 0 && (
            <>
              <Typography component="h3" variant="subtitle2">
                המשך עבודה על כתב כמויות
              </Typography>
              {rows.map(item => (
                <Box key={item.id} sx={page.row({ gap: "8px" })}>
                  <Button
                    text={item.name}
                    disabled={create.isPending}
                    onClick={() => onSelect(item.id)}
                    variant={BUTTON_VARIANTS.SECONDARY}
                  />
                  <Typography variant="caption">
                    {ESTIMATE_STATUS_LABELS[item.status]} · {formatRelativeTime(item.updatedAt)}
                  </Typography>
                </Box>
              ))}
            </>
          )}
          {estimates.hasNextPage && (
            <Button
              text="כתבי כמויות נוספים"
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => void estimates.fetchNextPage()}
              disabled={estimates.isFetchingNextPage || create.isPending}
            />
          )}
        </Box>
      </Box>
    </>
  );
};

const BoardEstimateWorkflow: FC<IBoardEstimateProps> = props => {
  const [id, setId] = useState<string | null>(props.initialEstimateId ?? null);
  const detail = useEstimateQuery(id);
  const navigate = useNavigate();
  const styles = useThreadStyles();
  const restoreList = () => setId(null);
  if (!id) return <EstimateSelection {...props} onSelect={setId} />;
  if (detail.data && detail.data.projectId === props.projectId && !detail.isError) {
    return (
      <EstimateGuide
        {...props}
        key={id}
        onBack={restoreList}
        estimate={detail.data}
        onOpenEditor={() => {
          props.onClose();
          void navigate(buildEstimateDetailPath(id));
        }}
      />
    );
  }
  return (
    <>
      <JennyHeader
        {...props}
        hasMessages={false}
        onNewChat={restoreList}
        canStartNewChat={false}
        subtitlePrefix="כתבי כמויות · "
        contextLabel={props.projectName}
      />
      <Box sx={styles.thread}>
        {detail.isPending ? (
          <LoadingState label="טוענת כתב כמויות…" />
        ) : (
          <>
            <InlineError
              message={
                detail.isError
                  ? getApiErrorMessage(detail.error)
                  : "כתב הכמויות אינו משויך לפרויקט שנבחר."
              }
            />
            {detail.isError && (
              <Button
                text="טעינה מחדש"
                variant={BUTTON_VARIANTS.SECONDARY}
                onClick={() => void detail.refetch()}
              />
            )}
          </>
        )}
        <Button
          onClick={restoreList}
          text="חזרה לכתבי הכמויות"
          variant={BUTTON_VARIANTS.SECONDARY}
        />
      </Box>
    </>
  );
};

export default BoardEstimateWorkflow;
