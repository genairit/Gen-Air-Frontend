import { Box } from "@mui/material";
import type { IEngineeringDrawing } from "../../../interfaces/engineering-drawing.interface";
import {
  PLAN_DRAWER_COPY,
  DRAWING_STATUS_LABELS,
} from "../../../constants/engineering-drawing.constant";

const stamp = (value: string) => new Date(value).toLocaleString("he-IL");
const SEND_HEADERS = [
  PLAN_DRAWER_COPY.SEND_VERSION,
  PLAN_DRAWER_COPY.SEND_DATE,
  PLAN_DRAWER_COPY.SEND_TO,
  PLAN_DRAWER_COPY.SEND_FILES,
  PLAN_DRAWER_COPY.SEND_BY,
];

/** The plan's history: the sends to execution (files and recipients) and every status event. */
const PlanHistoryCard = ({ drawing }: { drawing: IEngineeringDrawing }) => (
  <Box open component="details">
    <Box component="summary">
      <Box component="b">{PLAN_DRAWER_COPY.HISTORY}</Box>
      {drawing.sends.length > 0 && ` · ${drawing.sends.length} ${PLAN_DRAWER_COPY.SENDS}`}
    </Box>
    {drawing.sends.length > 0 && (
      <Box component="table" sx={{ width: "100%", textAlign: "start" }}>
        <Box component="thead">
          <Box component="tr">
            {SEND_HEADERS.map(header => (
              <Box key={header} component="th">
                {header}
              </Box>
            ))}
          </Box>
        </Box>
        <Box component="tbody">
          {drawing.sends.map((send, index) => (
            <Box key={send.at} component="tr">
              <Box component="td">{index + 1}</Box>
              <Box component="td">{stamp(send.at)}</Box>
              <Box dir="auto" component="td">
                {send.to}
              </Box>
              <Box component="td">
                {send.files.map(file => (
                  <Box key={file.url || file.title}>
                    <Box component="a" href={file.url} target="_blank" rel="noopener noreferrer">
                      {file.title}
                    </Box>
                  </Box>
                ))}
              </Box>
              <Box component="td">{send.by}</Box>
            </Box>
          ))}
        </Box>
      </Box>
    )}
    <Box component="ol">
      {drawing.events.map(event => (
        <Box component="li" key={`${event.at}-${event.status}-${event.note}`}>
          <Box component="strong">{DRAWING_STATUS_LABELS[event.status]}</Box> · {event.actorName} ·{" "}
          {stamp(event.at)}
          {event.recipient && <Box component="div">נמען: {event.recipient}</Box>}
          {event.note && (
            <Box dir="auto" component="div">
              {event.note}
            </Box>
          )}
          {event.checks.length > 0 && <Box component="div">נבדקו {event.checks.length} סעיפים</Box>}
        </Box>
      ))}
    </Box>
  </Box>
);

export default PlanHistoryCard;
