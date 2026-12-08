/** 쉼표와 해시태그 형식을 함께 지원하며 표시할 태그만 반환한다. */
export function parseSiteTags(value: string | null | undefined): string[] {
  return (value ?? '').split(/[,#]+/u).map((tag) => tag.trim()).filter(Boolean)
}
