import {
  JENNY_COPY,
  JENNY_MARK_PRESETS,
  JENNY_CONTEXT_TYPES,
  JENNY_WORKSPACE_COPY,
} from "../../constants/jenny.constant";

import { useRef } from "react";
import type { FC } from "react";
import { Box } from "@mui/material";
import Button from "../../components/Button/Button";
import { ASSISTANT_STYLES } from "./AssistantPage.style";
import { useJennyChat } from "../../hooks/jenny-chat.hook";
import { useSessionUser } from "../../store/session.store";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import JennyChat from "../../components/Jenny/components/JennyChat";
import JennyMark from "../../components/Jenny/components/JennyMark";
import { useThreadStyles } from "../../components/Jenny/JennyThread.style";

const WORKSPACE_CONTEXT = { type: JENNY_CONTEXT_TYPES.WORKSPACE } as const;
const TITLE_ID = "assistant-page-title";

const AssistantPage: FC = () => {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const chat = useJennyChat(WORKSPACE_CONTEXT);
  const thread = useThreadStyles();
  const user = useSessionUser();

  const emptyState = (
    <Box sx={thread.empty}>
      <JennyMark preset={JENNY_MARK_PRESETS.EMPTY_STATE} />
      <Box component="p" sx={thread.greeting}>
        {JENNY_WORKSPACE_COPY.GREETING}
      </Box>
      <Box component="p" sx={thread.disclaimer}>
        {JENNY_WORKSPACE_COPY.HINT} {JENNY_COPY.DISCLAIMER}
      </Box>
      <Box sx={ASSISTANT_STYLES.suggestions}>
        {JENNY_WORKSPACE_COPY.SUGGESTIONS.map(text => (
          <Button
            key={text}
            text={text}
            onClick={() => {
              chat.setDraft(text);
              inputRef.current?.focus();
            }}
          />
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={ASSISTANT_STYLES.surface}>
      <JennyChat
        chat={chat}
        titleId={TITLE_ID}
        inputRef={inputRef}
        isFullScreen={false}
        emptyState={emptyState}
        placeholder={JENNY_WORKSPACE_COPY.PLACEHOLDER}
        contextLabel={JENNY_WORKSPACE_COPY.CONTEXT_LABEL}
        canOpenSources={hasPermission(user, PERMISSIONS.DRIVE_READ)}
      />
    </Box>
  );
};

export default AssistantPage;
