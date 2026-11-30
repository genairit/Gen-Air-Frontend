import { Box } from "@mui/material";
import { useState, type FC } from "react";
import Button from "../../../components/Button/Button";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { TEXT_DIRECTIONS } from "../../../constants/direction.constant";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { PROJECT_PURCHASE_COPY } from "../../../constants/project-purchase.constant";
import { useDeletePurchaseBillMutation } from "../../../hooks/mutations/project-boq.mutation";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";

interface IPurchaseBillDeleteProps {
  projectId: string;
  onDeleted?: () => void;
}

const PurchaseBillDelete: FC<IPurchaseBillDeleteProps> = ({ projectId, onDeleted }) => {
  const [open, setOpen] = useState(false);
  const remove = useDeletePurchaseBillMutation(projectId);
  const pending = remove.isPending;

  const confirm = async (): Promise<void> => {
    await remove.mutateAsync();
    setOpen(false);
    onDeleted?.();
  };

  const close = (): void => setOpen(false);

  return (
    <>
      <Button
        icon={ICON_NAMES.DELETE}
        size={BUTTON_SIZES.COMPACT}
        variant={BUTTON_VARIANTS.DANGER}
        text={PROJECT_PURCHASE_COPY.DELETE}
        onClick={() => setOpen(true)}
      />
      {open && (
        <GenericPopup
          open={open}
          onClose={close}
          closeDisabled={pending}
          closeAfterAction={false}
          dir={TEXT_DIRECTIONS.RTL}
          title={PROJECT_PURCHASE_COPY.DELETE_TITLE}
          buttons={{
            primary: {
              onClick: confirm,
              isDisabled: pending,
              text: pending ? PROJECT_PURCHASE_COPY.DELETING : PROJECT_PURCHASE_COPY.DELETE_CONFIRM,
            },
            secondary: { text: PROJECT_PURCHASE_COPY.DELETE_CANCEL, isDisabled: pending, onClick: close },
          }}
          content={<Box component="p">{PROJECT_PURCHASE_COPY.DELETE_BODY}</Box>}
        />
      )}
    </>
  );
};

export default PurchaseBillDelete;
