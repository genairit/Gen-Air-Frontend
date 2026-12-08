import type { FC } from "react";
import { Box } from "@mui/material";
import { useFlaggedPeopleQuery } from "../../hooks/queries/user-profile.query";
import { namesWithRole, type FlaggedRole } from "../../utilities/user-profile.utility";

interface IApproverNoticeProps {
  label: string;
  role: Extract<FlaggedRole, "quoteApprover" | "planApprover">;
}

/** Names of the employees flagged as approvers in their profile; renders nothing when none are set. */
const ApproverNotice: FC<IApproverNoticeProps> = ({ label, role }) => {
  const query = useFlaggedPeopleQuery();
  const names = namesWithRole(query.data, role);
  if (names.length === 0) {
    return null;
  }
  return (
    <Box component="p" role="status" sx={{ m: 0, fontSize: 13 }} data-testid="approver-notice">
      {label}: {names.join(", ")}
    </Box>
  );
};

export default ApproverNotice;
