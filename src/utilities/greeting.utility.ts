export const getGreeting = (hour: number): string => {
  if (hour >= 5 && hour < 12) return "בוקר טוב";
  if (hour >= 12 && hour < 17) return "צהריים טובים";
  if (hour >= 17 && hour < 21) return "ערב טוב";
  return "לילה טוב";
};

export const buildGreetingSubtitle = (name: string, hour: number): string => {
  const first = name.trim().split(/\s+/)[0] ?? "";

  return first ? `${getGreeting(hour)}, ${first}` : getGreeting(hour);
};
