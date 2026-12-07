import { useState } from "react";

export const useBillingDialogs = <TItem>() => {
  const [isCreating, setIsCreating] = useState(false);
  const [edited, setEdited] = useState<TItem | null>(null);
  const [deleted, setDeleted] = useState<TItem | null>(null);

  return {
    edited,
    deleted,
    isCreating,
    isFormOpen: isCreating || edited !== null,
    openCreate: () => setIsCreating(true),
    openEdit: (item: TItem) => setEdited(item),
    openDelete: (item: TItem) => setDeleted(item),
    closeDelete: () => setDeleted(null),
    closeForm: () => {
      setIsCreating(false);
      setEdited(null);
    },
  };
};
