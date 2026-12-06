import type { FC } from "react";
import Button from "../../components/Button/Button";
import EditApartmentForm from "./components/EditApartmentForm";
import InlineError from "../../components/InlineError/InlineError";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { useProjectContactsQuery } from "../../hooks/queries/project-contact.query";
import type { IApiProject, IApiProjectStage } from "../../interfaces/api.interface";

interface IEditApartmentFormPageProps {
  building: IApiProject;
  apartment: IApiProject;
  stages: IApiProjectStage[];
}

const EditApartmentFormPage: FC<IEditApartmentFormPageProps> = ({
  building,
  apartment,
  stages,
}) => {
  const contactsQuery = useProjectContactsQuery(apartment.id);

  if (contactsQuery.isPending) {
    return <LoadingState label="טוען אנשי קשר בדירה" />;
  }

  if (contactsQuery.isError && !contactsQuery.data) {
    return (
      <>
        <InlineError message={getApiErrorMessage(contactsQuery.error)} />
        <Button text="נסה שוב" onClick={() => void contactsQuery.refetch()} />
      </>
    );
  }

  return (
    <EditApartmentForm
      stages={stages}
      building={building}
      apartment={apartment}
      contacts={contactsQuery.data ?? []}
    />
  );
};

export default EditApartmentFormPage;
