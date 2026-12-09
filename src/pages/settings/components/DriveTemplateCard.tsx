import {
  useDriveTemplateTree,
  useDriveTemplateActions,
  useDriveTemplatePermissions,
} from "../../../hooks/drive-template-folder.hook";

import {
  STANDARD_DRIVE_FOLDERS,
  DRIVE_TEMPLATE_COPY as COPY,
} from "../../../constants/drive-template-folder.constant";

import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import CardHeader from "../../../components/CardHeader/CardHeader";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IDriveTemplateFolderNode } from "../../../interfaces/drive-template-folder.interface";

type TMode = { kind: "rename"; id: string } | { kind: "child"; id: string } | null;

interface IFolderRowProps {
  mode: TMode;
  depth: number;
  draft: string;
  busy: boolean;
  onSubmit: () => void;
  node: IDriveTemplateFolderNode;
  setMode: (mode: TMode) => void;
  onDelete: (id: string) => void;
  setDraft: (value: string) => void;
  perms: ReturnType<typeof useDriveTemplatePermissions>;
}

/** Props for a nested row: same handlers, the child as the node, one level deeper. */
const childProps = (props: IFolderRowProps, child: IDriveTemplateFolderNode): IFolderRowProps => ({
  ...props,
  node: child,
  depth: props.depth + 1,
});

const FolderRow = (props: IFolderRowProps) => {
  const { node, depth, mode, draft, busy, perms, setMode, setDraft, onSubmit, onDelete } = props;
  const styles = usePageStyles();
  const editing = mode?.id === node.id ? mode.kind : null;
  return (
    <>
      <Box sx={{ ...styles.row({ gap: "8px" }), paddingInlineStart: `${depth * 24}px` }}>
        {editing === "rename" ? (
          <>
            <TextField
              value={draft}
              maxLength={100}
              title={COPY.RENAME}
              onChange={setDraft}
              type={FIELD_TYPES.TEXT}
              validator={validateFreeText}
            />
            <Button text={COPY.SAVE} onClick={onSubmit} disabled={busy || !draft.trim()} />
            <Button
              text={COPY.CANCEL}
              onClick={() => setMode(null)}
              variant={BUTTON_VARIANTS.NEUTRAL}
            />
          </>
        ) : (
          <>
            <Box component="bdi">{node.name}</Box>
            {perms.canUpdate && (
              <Button
                text={COPY.RENAME}
                variant={BUTTON_VARIANTS.NEUTRAL}
                ariaLabel={`${COPY.RENAME} ${node.name}`}
                onClick={() => {
                  setDraft(node.name);
                  setMode({ kind: "rename", id: node.id });
                }}
              />
            )}
            {perms.canCreate && (
              <Button
                text={COPY.ADD_CHILD}
                variant={BUTTON_VARIANTS.NEUTRAL}
                ariaLabel={`${COPY.ADD_CHILD} ${node.name}`}
                onClick={() => {
                  setDraft("");
                  setMode({ kind: "child", id: node.id });
                }}
              />
            )}
            {perms.canDelete && (
              <Button
                disabled={busy}
                text={COPY.DELETE}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => onDelete(node.id)}
                ariaLabel={`${COPY.DELETE} ${node.name}`}
              />
            )}
          </>
        )}
      </Box>
      {editing === "child" && (
        <Box sx={{ ...styles.row({ gap: "8px" }), paddingInlineStart: `${(depth + 1) * 24}px` }}>
          <TextField
            value={draft}
            maxLength={100}
            onChange={setDraft}
            type={FIELD_TYPES.TEXT}
            title={COPY.ADD_PLACEHOLDER}
            validator={validateFreeText}
          />
          <Button text={COPY.ADD} onClick={onSubmit} disabled={busy || !draft.trim()} />
          <Button
            text={COPY.CANCEL}
            onClick={() => setMode(null)}
            variant={BUTTON_VARIANTS.NEUTRAL}
          />
        </Box>
      )}
      {node.children.map(child => (
        <FolderRow key={child.id} {...childProps(props, child)} />
      ))}
    </>
  );
};

const DriveTemplateCard = () => {
  const styles = usePageStyles();
  const perms = useDriveTemplatePermissions();
  const tree = useDriveTemplateTree();
  const actions = useDriveTemplateActions();
  const [mode, setMode] = useState<TMode>(null);
  const [draft, setDraft] = useState("");
  const [fresh, setFresh] = useState("");
  const error =
    actions.create.error ?? actions.rename.error ?? actions.remove.error ?? actions.seed.error;
  const busy =
    actions.create.isPending ||
    actions.rename.isPending ||
    actions.remove.isPending ||
    actions.seed.isPending;

  if (!perms.canRead) return null;

  const submit = () => {
    const name = draft.trim();
    if (!mode || !name) return;
    const done = { onSuccess: () => setMode(null) };
    if (mode.kind === "rename") actions.rename.mutate({ id: mode.id, name }, done);
    else actions.create.mutate({ name, parentId: mode.id }, done);
  };

  return (
    <Card ariaLabel={COPY.TITLE}>
      <CardHeader title={COPY.TITLE} subtitle={COPY.SUBTITLE} />
      {tree.isPending && <LoadingState />}
      {tree.data?.length === 0 && <Box>{COPY.EMPTY}</Box>}
      {tree.data?.length === 0 && perms.canCreate && (
        <Button
          disabled={busy}
          text={COPY.SEED}
          onClick={() => actions.seed.mutate(STANDARD_DRIVE_FOLDERS)}
        />
      )}
      <Box sx={styles.stack({ gap: "6px" })}>
        {tree.data?.map(node => (
          <FolderRow
            depth={0}
            node={node}
            mode={mode}
            busy={busy}
            key={node.id}
            draft={draft}
            perms={perms}
            setMode={setMode}
            onSubmit={submit}
            setDraft={setDraft}
            onDelete={id => actions.remove.mutate(id)}
          />
        ))}
      </Box>
      {perms.canCreate && (
        <Box sx={styles.row({ gap: "8px" })}>
          <TextField
            value={fresh}
            maxLength={100}
            onChange={setFresh}
            type={FIELD_TYPES.TEXT}
            title={COPY.ADD_PLACEHOLDER}
            validator={validateFreeText}
          />
          <Button
            text={COPY.ADD}
            disabled={busy || !fresh.trim()}
            onClick={() =>
              actions.create.mutate({ name: fresh.trim() }, { onSuccess: () => setFresh("") })
            }
          />
        </Box>
      )}
      {error && <InlineError message={COPY.ERROR} />}
    </Card>
  );
};
export default DriveTemplateCard;
