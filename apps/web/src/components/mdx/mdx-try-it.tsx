import { TryIt } from "@/components/playground/try-it";
import type { LessonLang } from "@/lib/lessons/types";

export function MdxTryIt({
  lang,
  code,
  seedSql,
}: {
  lang: LessonLang;
  code: string;
  seedSql?: string;
}) {
  return (
    <div className="my-6">
      <TryIt config={{ lang, code, seedSql }} />
    </div>
  );
}
