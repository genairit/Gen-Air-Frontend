import { Box } from "@mui/material";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { drawingService } from "../../../services/engineering-drawing.service";

export default function EngineeringDrawingPdf({
  projectId,
  id,
  name,
}: {
  projectId: string;
  id: string;
  name: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const download = useRef<HTMLAnchorElement>(null);
  const pdf = useQuery({
    queryKey: ["engineering-drawing-pdf", projectId, id],
    queryFn: ({ signal }) => drawingService.pdf(projectId, id, signal),
    staleTime: Infinity,
    gcTime: 0,
  });
  useEffect(() => {
    if (!pdf.data || !frame.current || !download.current) return;
    const url = URL.createObjectURL(pdf.data);
    frame.current.src = url;
    download.current.href = url;
    return () => URL.revokeObjectURL(url);
  }, [pdf.data]);
  if (pdf.isError) return <InlineError message={getApiErrorMessage(pdf.error)} />;
  if (!pdf.data) return <LoadingState label="טוען תוכנית…" />;
  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <Box
        ref={frame}
        title={name}
        component="iframe"
        sx={{ width: "100%", height: "55vh", border: 0 }}
      />
      <Box component="a" ref={download} download={name}>
        הורדת גרסת PDF זו
      </Box>
    </Box>
  );
}
