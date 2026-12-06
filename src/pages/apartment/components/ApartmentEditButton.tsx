import {
  toApartmentUnitValues,
  toApartmentUnitChanges,
} from "../../../utilities/apartment.utility";

import {
  APARTMENT_PAGE_COPY,
  EDIT_APARTMENT_COPY,
  APARTMENT_UNIT_FIELDS,
} from "../../../constants/apartment.constant";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import { type FC, useRef, useState } from "react";
import Button from "../../../components/Button/Button";
import { ICON_NAMES } from "../../../constants/icon.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import type { IApartmentUnitValues } from "../../../interfaces/apartment.interface";
import { useUpdateApartmentMutation } from "../../../hooks/mutations/apartment.mutation";
import ApartmentUnitFields from "../../../components/ApartmentUnitFields/ApartmentUnitFields";

interface IApartmentEditButtonProps {
  apartment: IApiProject;
}

const ApartmentEditButton: FC<IApartmentEditButtonProps> = ({ apartment }) => {
  const initialFocusRef = useRef<HTMLInputElement>(null);
  const [original, setOriginal] = useState<IApiProject | null>(null);
  const [values, setValues] = useState(() => toApartmentUnitValues(apartment));
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);
  const updateMutation = useUpdateApartmentMutation();

  const open = () => {
    setOriginal(apartment);
    setValues(toApartmentUnitValues(apartment));
    setIsSubmitAttempted(false);
  };

  const close = () => setOriginal(null);

  const updateValues = (changes: Partial<IApartmentUnitValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const save = async () => {
    setIsSubmitAttempted(true);

    const invalidField = APARTMENT_UNIT_FIELDS.find(
      field => !field.validate(values[field.field]).isValid,
    );
    if (invalidField || !original) {
      return;
    }

    const changes = toApartmentUnitChanges(original, values);
    if (Object.keys(changes).length > 0) {
      await updateMutation.mutateAsync({ apartmentId: original.id, changes });
    }

    close();
  };

  return (
    <>
      <Button
        onClick={open}
        icon={ICON_NAMES.EDIT}
        size={BUTTON_SIZES.COMPACT}
        text={EDIT_APARTMENT_COPY.TITLE}
        variant={BUTTON_VARIANTS.NEUTRAL}
      />
      {original && (
        <GenericPopup
          open
          dir="rtl"
          align="right"
          onClose={close}
          closeAfterAction={false}
          title={EDIT_APARTMENT_COPY.TITLE}
          initialFocusRef={initialFocusRef}
          closeDisabled={updateMutation.isPending}
          getActionErrorMessage={getApiErrorMessage}
          content={
            <ApartmentUnitFields
              values={values}
              onChange={updateValues}
              initialFocusRef={initialFocusRef}
              disabled={updateMutation.isPending}
              isSubmitAttempted={isSubmitAttempted}
            />
          }
          buttons={{
            primary: {
              onClick: save,
              text: EDIT_APARTMENT_COPY.SAVE,
              isDisabled: updateMutation.isPending,
            },
            secondary: {
              onClick: close,
              text: APARTMENT_PAGE_COPY.CANCEL,
              isDisabled: updateMutation.isPending,
            },
          }}
        />
      )}
    </>
  );
};

export default ApartmentEditButton;
