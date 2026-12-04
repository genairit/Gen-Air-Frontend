import {
  getOptionId,
  getFieldCursor,
  getComboboxAriaProps,
} from "./utilities/autocomplete.utility";

import {
  AUTOCOMPLETE_TEXTS,
  AUTOCOMPLETE_LAYOUT,
  AUTOCOMPLETE_COLORS,
  AUTOCOMPLETE_MOTION as MOTION,
} from "../../constants/autocomplete.constant";

import { useStyles } from "./Autocomplete.style";
import { type FC, useImperativeHandle } from "react";
import OptionList from "./components/OptionList/OptionList";
import { usePresence } from "../../hooks/use-presence.hook";
import SearchField from "./components/SearchField/SearchField";
import { useGeneratedId } from "../../hooks/use-generated-id.hook";
import { useKeyboardInset } from "../../hooks/use-keyboard-inset.hook";
import { hasRenderableChildren } from "../../utilities/react-node.utility";
import { Box, useTheme, InputBase, ClickAwayListener } from "@mui/material";
import { useAutocompleteSearch } from "./hooks/use-autocomplete-search.hook";
import SearchModeOverlay from "./components/SearchModeOverlay/SearchModeOverlay";
import { type IAutocompleteProps } from "../../interfaces/autocomplete.interface";

const Autocomplete: FC<IAutocompleteProps> = ({
  hint,
  label,
  ariaLabel,
  value,
  colors,
  options,
  selectedItem = null,
  emptyFeedback = null,
  onChange,
  onSearch,
  disabled = false,
  startIcon,
  onLoadMore,
  actionsRef,
  required = false,
  hasShadow = true,
  isLoading = false,
  isClearable = true,
  isSearchMode = true,
  isInputReadOnly = false,
  isSearchIconShown = true,
  isMatchHighlighted = true,
  isClientFiltered = true,
  searchModeContainer = null,
  emptyText = AUTOCOMPLETE_TEXTS.EMPTY,
  cancelText = AUTOCOMPLETE_TEXTS.CANCEL,
  clearLabel = AUTOCOMPLETE_TEXTS.CLEAR,
  pageSize = AUTOCOMPLETE_LAYOUT.PAGE_SIZE,
  loadingText = AUTOCOMPLETE_TEXTS.LOADING,
  placeholder = AUTOCOMPLETE_TEXTS.PLACEHOLDER,
  maxVisibleRows = AUTOCOMPLETE_LAYOUT.DEFAULT_VISIBLE_ROWS,
}) => {
  const inputId = useGeneratedId();
  const listId = `${inputId}-list`;
  const hintId = `${inputId}-hint`;
  const searchInputId = `${inputId}-search`;
  const { palette: mui } = useTheme();
  const palette = {
    ...AUTOCOMPLETE_COLORS,
    surface: mui.background.paper,
    background: mui.background.default,
    border: mui.divider,
    text: mui.text.primary,
    accent: mui.primary.main,
    label: mui.text.secondary,
    hint: mui.text.secondary,
    placeholder: mui.text.secondary,
    ...colors,
  };

  const styles = useStyles({ colors: palette, hasShadow });

  const search = useAutocompleteSearch({
    value,
    options,
    selectedItem,
    pageSize,
    onChange,
    onSearch,
    isLoading,
    onLoadMore,
    autoFocusSearch: isSearchMode,
    isClientFiltered,
  });

  useImperativeHandle(actionsRef, () => ({ open: search.openSearch }));

  const isDropDownOpen = search.isOpen && !isSearchMode;
  const isSearchModeOpen = search.isOpen && isSearchMode;
  const keyboardInset = useKeyboardInset(isSearchModeOpen);
  const dropDownPresence = usePresence(isDropDownOpen, MOTION.DROP_DOWN_MS);
  const searchModePresence = usePresence(isSearchModeOpen, MOTION.SEARCH_EXIT_MS);

  const hasValue = search.selectedOption !== null;
  const isValueClearShown = isClearable && !disabled && hasValue;
  const isTrigger = isSearchMode || isInputReadOnly;
  const fieldCursor = getFieldCursor(disabled, isTrigger);
  const selectedLabel = search.selectedOption?.label ?? "";
  const isQueryClearShown = isClearable && search.query !== "";
  const fieldValue = isDropDownOpen ? search.query : selectedLabel;
  const searchPlaceholder = search.selectedOption?.label ?? placeholder;
  const fieldPlaceholder = isDropDownOpen ? searchPlaceholder : placeholder;
  const activeOptionId = search.activeOption
    ? getOptionId(listId, search.activeOption.value)
    : null;
  const hasEmptyFeedback = hasRenderableChildren(emptyFeedback);
  const showEmptyMessage = search.isEmpty && !hasEmptyFeedback;
  const showEmptyFeedback = search.isEmpty && hasEmptyFeedback;
  const feedbackInputRef = isSearchMode ? search.searchInputRef : search.inputRef;
  const focusFeedbackInput = (): void => feedbackInputRef.current?.focus();
  const feedback = showEmptyFeedback ? (
    <Box onClickCapture={focusFeedbackInput}>{emptyFeedback}</Box>
  ) : null;

  const comboboxAriaProps = getComboboxAriaProps({
    listId,
    hintId,
    required,
    activeOptionId,
    hasHint: Boolean(hint),
    isOpen: search.isOpen,
  });

  const handleClickAway = (): void => {
    if (!isDropDownOpen) {
      return;
    }

    search.closeSearch();
  };

  const handleOpen = (): void => {
    if (disabled) {
      return;
    }

    search.inputRef.current?.focus();
    search.openSearch();
  };

  const optionList = (
    <OptionList
      value={value}
      listId={listId}
      colors={palette}
      query={search.query}
      emptyText={emptyText}
      isLoading={isLoading}
      listRef={search.listRef}
      loadingText={loadingText}
      isEmpty={showEmptyMessage}
      onSelect={search.selectOption}
      maxVisibleRows={maxVisibleRows}
      options={search.visibleOptions}
      activeIndex={search.activeIndex}
      onActivate={search.setActiveIndex}
      onScroll={search.handleListScroll}
      isMatchHighlighted={isMatchHighlighted}
    />
  );

  const searchModeField = (
    <SearchField
      colors={palette}
      hasShadow={hasShadow}
      startIcon={startIcon}
      clearLabel={clearLabel}
      onClear={search.clearQuery}
      isClearShown={isQueryClearShown}
      isSearchIconShown={isSearchIconShown}
    >
      <InputBase
        autoFocus
        id={searchInputId}
        disabled={disabled}
        value={search.query}
        sx={styles.input("text")}
        onChange={search.typeQuery}
        placeholder={searchPlaceholder}
        onKeyDown={search.handleKeyDown}
        inputRef={search.searchInputRef}
        inputProps={{ ...comboboxAriaProps, "aria-label": ariaLabel ?? label ?? placeholder }}
      />
    </SearchField>
  );

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box sx={styles.root}>
        {label && (
          <Box component="label" htmlFor={inputId} sx={styles.label}>
            {label}
            {required && (
              <Box component="em" sx={styles.required}>
                *
              </Box>
            )}
          </Box>
        )}
        <SearchField
          colors={palette}
          onOpen={handleOpen}
          cursor={fieldCursor}
          hasShadow={hasShadow}
          startIcon={startIcon}
          clearLabel={clearLabel}
          onClear={search.clearValue}
          isClearShown={isValueClearShown}
          isSearchIconShown={isSearchIconShown}
        >
          <InputBase
            id={inputId}
            value={fieldValue}
            disabled={disabled}
            inputRef={search.inputRef}
            onChange={search.typeQuery}
            placeholder={fieldPlaceholder}
            onKeyDown={search.handleKeyDown}
            readOnly={isSearchMode || isInputReadOnly}
            inputProps={{ ...comboboxAriaProps, "aria-label": ariaLabel }}
            sx={[styles.input(fieldCursor), hasValue && styles.selectedInput]}
          />
        </SearchField>
        {dropDownPresence.isDisplayed && (
          <Box sx={[styles.dropDown, dropDownPresence.isExiting && styles.dropDownExit]}>
            {optionList}
            {feedback}
          </Box>
        )}
        {searchModePresence.isDisplayed && (
          <SearchModeOverlay
            label={label}
            colors={palette}
            hasShadow={hasShadow}
            cancelText={cancelText}
            field={searchModeField}
            labelFor={searchInputId}
            onClose={search.closeSearch}
            keyboardInset={keyboardInset}
            container={searchModeContainer}
            isExiting={searchModePresence.isExiting}
          >
            {optionList}
            {feedback}
          </SearchModeOverlay>
        )}
        {hint && (
          <Box id={hintId} component="p" sx={styles.hint}>
            {hint}
          </Box>
        )}
      </Box>
    </ClickAwayListener>
  );
};

export default Autocomplete;
