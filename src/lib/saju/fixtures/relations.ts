/** Independent transcription of published relationship lists; never derive from engine tables.
 * https://sajuguide.com/zh-hans/learn/combinations-and-clashes/ (五合, 六合, 三合, 三会, 六冲)
 * https://www.lifeaplugin.com/course/09-branch-clashes/ (刑, 六破, 六害; pairwise 刑 convention)
 */
export const RELATION_REFERENCE = {
  천간합: ["甲己", "乙庚", "丙辛", "丁壬", "戊癸"],
  육합: ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"],
  충: ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"],
  파: ["子酉", "卯午", "辰丑", "未戌", "寅亥", "巳申"],
  해: ["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"],
  형: ["子卯", "寅巳", "巳申", "寅申", "丑戌", "戌未", "丑未", "辰辰", "午午", "酉酉", "亥亥", "寅巳申", "丑戌未"],
  삼합: ["申子辰", "亥卯未", "寅午戌", "巳酉丑"],
  방합: ["寅卯辰", "巳午未", "申酉戌", "亥子丑"],
} as const;