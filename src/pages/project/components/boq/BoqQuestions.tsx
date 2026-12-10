import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import BoqTextField from "./BoqTextField";
import Card from "../../../../components/Card/Card";
import Chip from "../../../../components/Chip/Chip";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import { CHIP_VARIANTS } from "../../../../constants/chip.constant";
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
  /** Marking a question as a standing rule is for administrators. */
  canMakePermanent: boolean;
  onChange: (questions: IBoqQuestion[]) => void;
}

const MAX_OPTIONS = 3;
const parseOptions = (text: string) =>
  text
    .split(/[,\n]/)
    .map(option => option.trim())
    .filter(Boolean)
    .slice(0, MAX_OPTIONS);

/** Questions to clear up with the architect / client, with what was seen and assumed and quick answer buttons. */
const BoqQuestions: FC<IBoqQuestionsProps> = ({
  step,
  questions,
  disabled,
  onChange,
  onApplied,
  canMakePermanent,
}) => {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const open = questions.filter(question => !question.answer).length;
  const patch = (id: string, change: Partial<IBoqQuestion>) =>
    onChange(
      questions.map(question => (question.id === id ? { ...question, ...change } : question)),
    );
  const add = () => {
    const title = draft.trim();
    if (!title) return;
    onChange([...questions, { id: crypto.randomUUID(), title, options: [] }]);
    setDraft("");
  };

  return (
    <Card>
      <CardHeader
        title={BOQ_WORKFLOW_COPY.QUESTIONS}
        badge={open > 0 ? `${BOQ_WORKFLOW_COPY.OPEN_QUESTIONS}: ${open}` : undefined}
      />
      {questions.length === 0 && <Box component="span">{BOQ_WORKFLOW_COPY.NO_QUESTIONS}</Box>}
      {questions.map((question, index) => (
        <Card key={question.id} ariaLabel={question.title}>
          <Box sx={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <Box component="b">{index + 1}.</Box>
            <Box dir="auto" component="b" sx={{ flex: "1 1 220px" }}>
              {question.title}
            </Box>
            {question.permanent && (
              <Chip variant={CHIP_VARIANTS.INFO} label={BOQ_WORKFLOW_COPY.PERMANENT} />
            )}
            {!disabled && (
              <Button
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => setEditing(editing === question.id ? null : question.id)}
                text={
                  editing === question.id ? BOQ_WORKFLOW_COPY.DONE_EDIT : BOQ_WORKFLOW_COPY.EDIT
                }
              />
            )}
            {!disabled && (
              <Button
                text="✕"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => onChange(questions.filter(item => item.id !== question.id))}
              />
            )}
          </Box>
          {editing === question.id ? (
            <Box sx={{ display: "grid", gap: "8px" }}>
              <BoqTextField
                title="כותרת"
                value={question.title}
                type={FIELD_TYPES.TEXT}
                onChange={title => patch(question.id, { title })}
              />
              <BoqTextField
                type={FIELD_TYPES.TEXT}
                value={question.seen ?? ""}
                title={BOQ_WORKFLOW_COPY.SEEN}
                onChange={seen => patch(question.id, { seen })}
              />
              <BoqTextField
                type={FIELD_TYPES.TEXT}
                value={question.assumed ?? ""}
                title={BOQ_WORKFLOW_COPY.ASSUMED}
                onChange={assumed => patch(question.id, { assumed })}
              />
              <BoqTextField
                type={FIELD_TYPES.TEXT}
                title={BOQ_WORKFLOW_COPY.OPTIONS}
                value={(question.options ?? []).join(", ")}
                onChange={text => patch(question.id, { options: parseOptions(text) })}
              />
            </Box>
          ) : (
            <>
              {question.seen && (
                <Box dir="auto">
                  <Box component="b">{BOQ_WORKFLOW_COPY.SEEN}:</Box> {question.seen}
                </Box>
              )}
              {question.assumed && (
                <Box dir="auto">
                  <Box component="b">{BOQ_WORKFLOW_COPY.ASSUMED}:</Box> {question.assumed}
                </Box>
              )}
            </>
          )}
          {(question.options ?? []).length > 0 && (
            <Box sx={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(question.options ?? []).map(option => (
                <Button
                  key={option}
                  text={option}
                  disabled={disabled}
                  size={BUTTON_SIZES.COMPACT}
                  onClick={() => patch(question.id, { answer: option })}
                  variant={
                    question.answer === option ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.SECONDARY
                  }
                />
              ))}
            </Box>
          )}
          <BoqTextField
            disabled={disabled}
            type={FIELD_TYPES.TEXT}
            value={question.answer ?? ""}
            title={BOQ_WORKFLOW_COPY.ANSWER}
            onChange={answer => patch(question.id, { answer })}
          />
          {question.answer && (
            <Box sx={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              {question.by && (
                <Box component="span">
                  {BOQ_WORKFLOW_COPY.ANSWERED_BY} {question.by}
                  {question.at && ` · ${new Date(question.at).toLocaleString("he-IL")}`}
                </Box>
              )}
              {(canMakePermanent || question.permanent) && (
                <CheckBox
                  value={question.permanent ?? false}
                  disabled={disabled || !canMakePermanent}
                  text={BOQ_WORKFLOW_COPY.PERMANENT_ADMIN}
                  onChange={permanent => patch(question.id, { permanent })}
                />
              )}
            </Box>
          )}
        </Card>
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
