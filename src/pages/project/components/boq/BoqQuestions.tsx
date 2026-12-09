import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import BoqTextField from "./BoqTextField";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { BOQ_WORKFLOW_COPY } from "../../../../constants/boq-estimate.constant";
import type { IBoqQuestion } from "../../../../interfaces/boq-estimate.interface";
import { canMarkAnswersApplied } from "../../../../utilities/boq-estimate.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IBoqQuestionsProps {
  step?: number;
  disabled: boolean;
  onApplied: () => void;
  questions: IBoqQuestion[];
  onChange: (questions: IBoqQuestion[]) => void;
}

/** Questions to clear up with the architect / client; a permanent one is kept as a standing rule. */
const BoqQuestions: FC<IBoqQuestionsProps> = ({
  step,
  questions,
  disabled,
  onChange,
  onApplied,
}) => {
  const [draft, setDraft] = useState("");
  const open = questions.filter(question => !question.answer).length;
  const patch = (id: string, change: Partial<IBoqQuestion>) =>
    onChange(
      questions.map(question => (question.id === id ? { ...question, ...change } : question)),
    );
  const add = () => {
    const title = draft.trim();
    if (!title) return;
    onChange([...questions, { id: crypto.randomUUID(), title }]);
    setDraft("");
  };

  return (
    <Card>
      <CardHeader
        title={BOQ_WORKFLOW_COPY.QUESTIONS}
        badge={open > 0 ? `${BOQ_WORKFLOW_COPY.OPEN_QUESTIONS}: ${open}` : undefined}
      />
      {questions.length === 0 && <Box component="span">{BOQ_WORKFLOW_COPY.NO_QUESTIONS}</Box>}
      {questions.map(question => (
        <Box
          key={question.id}
          sx={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "end" }}
        >
          <Box component="b" sx={{ flex: "1 1 220px" }}>
            {question.title}
          </Box>
          <BoqTextField
            disabled={disabled}
            type={FIELD_TYPES.TEXT}
            value={question.answer ?? ""}
            title={BOQ_WORKFLOW_COPY.ANSWER}
            onChange={answer => patch(question.id, { answer })}
          />
          <CheckBox
            disabled={disabled}
            text={BOQ_WORKFLOW_COPY.PERMANENT}
            value={question.permanent ?? false}
            onChange={permanent => patch(question.id, { permanent })}
          />
          {!disabled && (
            <Button
              text="✕"
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => onChange(questions.filter(item => item.id !== question.id))}
            />
          )}
        </Box>
      ))}
      {!disabled && canMarkAnswersApplied(step, questions) && (
        <Button
          onClick={onApplied}
          variant={BUTTON_VARIANTS.PRIMARY}
          text={BOQ_WORKFLOW_COPY.ANSWERS_APPLIED}
        />
      )}
      {!disabled && (
        <Box sx={{ display: "flex", gap: "8px", alignItems: "end" }}>
          <BoqTextField
            value={draft}
            onChange={setDraft}
            type={FIELD_TYPES.TEXT}
            placeholder={BOQ_WORKFLOW_COPY.QUESTION_PLACEHOLDER}
          />
          <Button
            onClick={add}
            variant={BUTTON_VARIANTS.SECONDARY}
            text={BOQ_WORKFLOW_COPY.ADD_QUESTION}
          />
        </Box>
      )}
    </Card>
  );
};

export default BoqQuestions;
