import { useState } from "react";
import InlineError from "../../../components/InlineError/InlineError";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useApartmentPagesQuery } from "../../../hooks/queries/apartment.query";

interface IJennyApartmentPickerProps {
  buildingId: string;
  apartmentId: string | null;
  onChange: (id: string | null) => void;
}

const JennyApartmentPicker = ({
  buildingId,
  apartmentId,
  onChange,
}: IJennyApartmentPickerProps) => {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const apartments = useApartmentPagesQuery(buildingId, { search: debounced, stageId: null });
  const rows = apartments.data?.pages.flatMap(page => page.items) ?? [];

  return (
    <>
      <Autocomplete
        title="דירה"
        value={apartmentId}
        onChange={onChange}
        onSearch={setSearch}
        isClientFiltered={false}
        isLoading={apartments.isFetching}
        placeholder="כל הבניין, או חיפוש דירה"
        items={rows.map(row => ({ value: row.id, label: `${row.name} · ${row.code}` }))}
      />
      {apartments.isError && <InlineError message={getApiErrorMessage(apartments.error)} />}
    </>
  );
};

export default JennyApartmentPicker;
