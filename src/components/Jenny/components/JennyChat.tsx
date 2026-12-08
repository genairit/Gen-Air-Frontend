import JennyThread from "./JennyThread";
import JennyHeader from "./JennyHeader";
import JennyComposer from "./JennyComposer";
import type { FC, ReactNode, RefObject } from "react";
import type { IJennyChat } from "../../../interfaces/jenny.interface";
import { focusConnectedElement } from "../../../utilities/focus.utility";

interface IJennyChatProps {
  titleId: string;
  chat: IJennyChat;
  scope?: ReactNode;
  onClose?: () => void;
  placeholder?: string;
  contextLabel: string;
  isFullScreen: boolean;
  emptyState?: ReactNode;
  canOpenSources: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}

const JennyChat: FC<IJennyChatProps> = ({
  chat,
  titleId,
  onClose,
  inputRef,
  contextLabel,
  isFullScreen,
  canOpenSources,
  scope,
  emptyState,
  placeholder,
}) => {
  const startNewChat = () => {
    chat.startNewChat();
    focusConnectedElement(inputRef.current);
  };

  const retryAnswer = async () => {
    focusConnectedElement(inputRef.current);
    await chat.retry();
  };

  return (
    <>
      <JennyHeader
        titleId={titleId}
        onClose={onClose}
        onNewChat={startNewChat}
        contextLabel={contextLabel}
        isFullScreen={isFullScreen}
        hasMessages={chat.hasMessages}
        canStartNewChat={chat.canStartNewChat}
      />
      {scope}
      <JennyThread
        chat={chat}
        onRetry={retryAnswer}
        emptyState={emptyState}
        canOpenSources={canOpenSources}
      />
      <JennyComposer
        chat={chat}
        inputRef={inputRef}
        placeholder={placeholder}
        isFullScreen={isFullScreen}
      />
    </>
  );
};

export default JennyChat;
