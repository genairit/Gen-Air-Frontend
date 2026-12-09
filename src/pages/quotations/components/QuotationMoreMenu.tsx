import { useState, type FC } from "react";
import Button from "../../../components/Button/Button";
import { QUOTATION_MORE_COPY } from "../../../constants/quotation.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import ChoiceMenu, { type IChoiceMenuOption } from "../../../components/ChoiceMenu/ChoiceMenu";

interface IQuotationMoreMenuProps {
  options: IChoiceMenuOption[];
}

/** The prototype's "⋯ עוד פעולות": the secondary actions of a quote behind one button. */
const QuotationMoreMenu: FC<IQuotationMoreMenuProps> = ({ options }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (options.length === 0) return null;

  return (
    <>
      <Button
        text="⋯"
        variant={BUTTON_VARIANTS.NEUTRAL}
        ariaLabel={QUOTATION_MORE_COPY.LABEL}
        onClick={event => setAnchor(event.currentTarget)}
      />
      <ChoiceMenu
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        title={QUOTATION_MORE_COPY.LABEL}
        options={options.map(option => ({
          ...option,
          onSelect: () => {
            setAnchor(null);
            option.onSelect();
          },
        }))}
      />
    </>
  );
};

export default QuotationMoreMenu;
