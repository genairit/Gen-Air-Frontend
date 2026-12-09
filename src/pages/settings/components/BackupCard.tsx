import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import CardHeader from "../../../components/CardHeader/CardHeader";
import InlineError from "../../../components/InlineError/InlineError";
import { useBackupDownload, BACKUP_COPY } from "../../../hooks/backup.hook";

const BackupCard = () => {
  const styles = usePageStyles();
  const { busy, error, download } = useBackupDownload();

  return (
    <Card>
      <CardHeader title={BACKUP_COPY.TITLE} subtitle={BACKUP_COPY.SUBTITLE} />
      {error && <InlineError message={error} />}
      <Box sx={styles.row({})}>
        <Button isLoading={busy} text={BACKUP_COPY.BUTTON} onClick={() => void download()} />
      </Box>
    </Card>
  );
};
export default BackupCard;
