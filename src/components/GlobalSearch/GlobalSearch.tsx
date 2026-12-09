import {
  flattenSections,
  moveActiveIndex,
  type IGlobalSearchResult,
} from "../../utilities/global-search.utility";

import {
  GLOBAL_SEARCH_TEXT,
  GLOBAL_SEARCH_GROUP_LABELS,
  GLOBAL_SEARCH_SHORTCUT_KEY,
} from "../../constants/global-search.constant";

import Icon from "../Icon/Icon";
import { Box, InputBase } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useStyles } from "./GlobalSearch.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import { useGlobalSearch } from "../../hooks/global-search.hook";
import { type FC, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

const GlobalSearch: FC = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const { sections, enabled, isFetching } = useGlobalSearch(query);
  const flat = useMemo(() => flattenSections(sections), [sections]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== GLOBAL_SEARCH_SHORTCUT_KEY || isTypingTarget(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const close = () => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const open = (result: IGlobalSearchResult) => {
    navigate(result.to);
    close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") return close();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(index =>
        moveActiveIndex(index, event.key === "ArrowDown" ? 1 : -1, flat.length),
      );
    }
    if (event.key === "Enter") {
      const target = flat[activeIndex] ?? flat[0];
      if (target) open(target);
    }
  };

  const showPanel = isOpen && enabled;

  return (
    <Box ref={rootRef} role="search" sx={styles.root}>
      <Box sx={styles.field}>
        <Icon size={18} name={ICON_NAMES.SEARCH} />
        <InputBase
          value={query}
          sx={styles.input}
          inputRef={inputRef}
          onKeyDown={onKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={GLOBAL_SEARCH_TEXT.placeholder}
          inputProps={{ "aria-label": GLOBAL_SEARCH_TEXT.placeholder }}
          onChange={event => {
            setQuery(event.target.value);
            setActiveIndex(-1);
            setIsOpen(true);
          }}
        />
      </Box>
      {showPanel && (
        <Box sx={styles.panel}>
          {!flat.length && (
            <Box sx={styles.message}>
              {isFetching ? GLOBAL_SEARCH_TEXT.loading : GLOBAL_SEARCH_TEXT.empty}
            </Box>
          )}
          {sections.map(section => (
            <Box key={section.group}>
              <Box sx={styles.groupLabel}>{GLOBAL_SEARCH_GROUP_LABELS[section.group]}</Box>
              {section.results.map(result => (
                <Box
                  type="button"
                  key={result.id}
                  component="button"
                  onClick={() => open(result)}
                  sx={styles.row(flat[activeIndex]?.id === result.id)}
                  onMouseEnter={() => setActiveIndex(flat.indexOf(result))}
                >
                  <Box sx={styles.rowTitle}>{result.title}</Box>
                  {result.subtitle && <Box sx={styles.rowSubtitle}>{result.subtitle}</Box>}
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default GlobalSearch;
