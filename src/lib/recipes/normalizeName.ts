/** Одно и то же название, записанное по-разному: " Свёкла" и "свекла". */
export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase().replaceAll("ё", "е");
}
