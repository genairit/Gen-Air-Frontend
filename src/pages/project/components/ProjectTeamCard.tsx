import {
  PROJECT_PAGE_COPY,
  PROJECT_PAGE_STATUS_COPY,
} from "../../../constants/project-page.constant";

import {
  BUTTON_SIZES,
  BUTTON_SHAPES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import {
  usePeopleStyles,
  PEOPLE_ROW_STYLES,
} from "../../../components/ProjectPeoplePanel/ProjectPeoplePanel.style";

import { type FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import { getInitials } from "../../../utilities/text.utility";
import { ICON_NAMES } from "../../../constants/icon.constant";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { callPhoneNumber } from "../../../utilities/employee.utility";
import { USER_ROLE_LABELS } from "../../../constants/user-role.constant";
import { useProgressiveRows } from "../../../hooks/progressive-rows.hook";
import type { IApiProjectMember } from "../../../interfaces/api.interface";

interface IProjectTeamCardProps {
  members: IApiProjectMember[];
}

const ProjectTeamCard: FC<IProjectTeamCardProps> = ({ members }) => {
  const styles = usePageStyles();
  const peopleStyles = usePeopleStyles();
  const membersWithUsers = members.filter(member => member.user);
  const { rows: visibleMembers, nextRef, hasMore } = useProgressiveRows(membersWithUsers, 5);

  return (
    <Card gap="8px" padding="8px">
      <CardHeader title={PROJECT_PAGE_COPY.TEAM_TITLE} />
      {membersWithUsers.length === 0 && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_PAGE_STATUS_COPY.NO_MEMBERS}
        </Box>
      )}
      <Box sx={styles.stack({ gap: "4px" })}>
        {visibleMembers.map(
          member =>
            member.user && (
              <Box
                key={member.id ?? member.userId}
                sx={{ ...styles.spacedRow, ...PEOPLE_ROW_STYLES }}
              >
                <Box sx={peopleStyles.identity}>
                  <Box aria-hidden sx={peopleStyles.avatar}>
                    {getInitials(`${member.user.firstName} ${member.user.lastName}`)}
                  </Box>
                  <Box>
                    <Box component="b" sx={peopleStyles.name}>
                      {member.user.firstName} {member.user.lastName}
                    </Box>
                    <Box sx={styles.caption}>{USER_ROLE_LABELS[member.role]}</Box>
                  </Box>
                </Box>
                {member.user.phone && (
                  <Button
                    icon={ICON_NAMES.PHONE}
                    size={BUTTON_SIZES.COMPACT}
                    shape={BUTTON_SHAPES.CIRCLE}
                    variant={BUTTON_VARIANTS.NEUTRAL}
                    onClick={() => callPhoneNumber(member.user!.phone)}
                    ariaLabel={`${PROJECT_PAGE_COPY.CALL_MEMBER} ${member.user.firstName} ${member.user.lastName}`}
                  />
                )}
              </Box>
            ),
        )}
      </Box>
      {hasMore && <Box ref={nextRef} sx={{ minHeight: 1 }} />}
    </Card>
  );
};

export default ProjectTeamCard;
