import type { FC } from "react";
import { Box } from "@mui/material";
import InlineError from "../../../components/InlineError/InlineError";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import { DRIVE_CHECK_COPY } from "../../../constants/drive-check.constant";
import { useDriveNameCheckQuery } from "../../../hooks/queries/drive-check.query";
import { NOTICE_VARIANTS } from "../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IDriveNameCheckNoticeProps {
  projectId: string;
}

/** The prototype's folder-name check and twin-folder warning, read-only. Shows nothing when the folder is as expected. */
const DriveNameCheckNotice: FC<IDriveNameCheckNoticeProps> = ({ projectId }) => {
  const query = useDriveNameCheckQuery(projectId, true);
  const check = query.data;
  if (query.isError) {
    return <InlineError message={DRIVE_CHECK_COPY.BULK_ERROR} />;
  }
  if (!check) {
    return null;
  }
  const hasNames = check.similar.length > 0 || check.other.length > 0;
  if (!hasNames && check.twins.length === 0) {
    return null;
  }

  return (
    <>
      {check.twins.length > 0 && (
        <NoticeBanner
          variant={NOTICE_VARIANTS.warning}
          title={DRIVE_CHECK_COPY.TWINS_TITLE}
          lines={[
            ...check.twins.map(twin => `${twin.name} · ${DRIVE_CHECK_COPY.TWIN_FILES(twin.files)}`),
            DRIVE_CHECK_COPY.TWINS_HINT,
          ]}
          actions={check.twins.map(twin =>
            twin.url ? (
              <Box
                key={twin.id}
                component="a"
                href={twin.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {DRIVE_CHECK_COPY.OPEN}
              </Box>
            ) : null,
          )}
        />
      )}
      {hasNames && (
        <NoticeBanner
          variant={NOTICE_VARIANTS.info}
          title={DRIVE_CHECK_COPY.NAMES_TITLE}
          lines={[
            ...check.similar.map(
              entry => `${DRIVE_CHECK_COPY.SIMILAR}: ${entry.existing} ← ${entry.standard}`,
            ),
            ...check.other.map(name => {
              const files = check.otherFiles[name] ?? 0;
              return `${DRIVE_CHECK_COPY.OTHER}: ${name} · ${
                files > 0 ? DRIVE_CHECK_COPY.OTHER_FILES(files) : DRIVE_CHECK_COPY.OTHER_EMPTY
              }`;
            }),
            DRIVE_CHECK_COPY.NAMES_HINT,
          ]}
        />
      )}
      <Box aria-hidden sx={styles.caption} />
    </>
  );
};

export default DriveNameCheckNotice;
