const brasiliaYear = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
});

export const currentYear = (now: Date) => Number(brasiliaYear.format(now));
