import { Box } from "@mui/material";
import Button from "../Button/Button";
import LoadingState from "../LoadingState/LoadingState";
import { useScrollReached } from "../../hooks/scroll-reached.hook";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../Button/constants/button.constants";

interface INextPageProps {
  isFetching: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: (options?: { cancelRefetch?: boolean }) => Promise<unknown>;
}

export default function NextPage({ query }: { query: INextPageProps }) {
  const load = () => query.fetchNextPage({ cancelRefetch: false });
  const ref = useScrollReached({
    isEnabled: query.hasNextPage && !query.isFetching && !query.isFetchNextPageError,
    onReach: load,
  });

  if (query.isFetchNextPageError) {
    return (
      <Button
        text="נסו שוב"
        size={BUTTON_SIZES.COMPACT}
        variant={BUTTON_VARIANTS.NEUTRAL}
        onClick={async () => {
          await load();
        }}
      />
    );
  }
  if (!query.hasNextPage) return null;

  return (
    <Box ref={ref} sx={{ minHeight: "1px", flexShrink: 0 }}>
      {query.isFetchingNextPage && <LoadingState label="טוען תוצאות נוספות" />}
    </Box>
  );
}
