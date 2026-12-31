const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => numberFormat.format(value);
