import { Box } from "@mui/material";
import { useState, type FC } from "react";
import Card from "../../../components/Card/Card";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import CardHeader from "../../../components/CardHeader/CardHeader";
import InlineError from "../../../components/InlineError/InlineError";
import { useDebouncedValue } from "../../../hooks/debounced-value.hook";
import { SEARCH_DEBOUNCE_MS } from "../../../constants/search.constant";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { CUSTOMER_MERGE_COPY } from "../../../constants/customer-merge.constant";
import QuotationEntityPicker from "../../quotations/components/QuotationEntityPicker";
import { useCustomersQuery, useMergeCustomerMutation } from "../../../hooks/queries/customer.query";

interface ICustomerMergeCardProps {
  customerId: string;
}

const CustomerMergeCard: FC<ICustomerMergeCardProps> = ({ customerId }) => {
  const styles = usePageStyles();
  const [search, setSearch] = useState("");
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const debounced = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const customers = useCustomersQuery({ search: debounced, prioritySyncStatus: null });
  const merge = useMergeCustomerMutation(customerId);
  const options = (customers.data ?? []).filter(customer => customer.id !== customerId);
  const choice = options.find(customer => customer.id === duplicateId) ?? null;

  return (
    <Card gap="12px" padding="24px">
      <CardHeader title={CUSTOMER_MERGE_COPY.TITLE} subtitle={CUSTOMER_MERGE_COPY.SUBTITLE} />
      <QuotationEntityPicker
        value={choice}
        options={options}
        onSearch={setSearch}
        loading={customers.isPending}
        label={CUSTOMER_MERGE_COPY.PICK}
        placeholder={CUSTOMER_MERGE_COPY.PLACEHOLDER}
        onChange={id => {
          setDuplicateId(id);
          setConfirmed(false);
          merge.reset();
        }}
      />
      {choice && (
        <CheckBox
          value={confirmed}
          text={CUSTOMER_MERGE_COPY.CONFIRM}
          onChange={async checked => setConfirmed(checked)}
        />
      )}
      <Box sx={styles.row({})}>
        <Button
          isLoading={merge.isPending}
          text={CUSTOMER_MERGE_COPY.ACTION}
          disabled={!choice || !confirmed || merge.isPending}
          onClick={() => {
            if (!duplicateId) return;
            merge.mutate(duplicateId, {
              onSuccess: () => {
                setDuplicateId(null);
                setConfirmed(false);
              },
            });
          }}
        />
        {merge.isSuccess && (
          <Box role="status" component="span">
            {CUSTOMER_MERGE_COPY.DONE(merge.data)}
          </Box>
        )}
      </Box>
      {merge.isError && <InlineError message={getApiErrorMessage(merge.error)} />}
    </Card>
  );
};

export default CustomerMergeCard;
