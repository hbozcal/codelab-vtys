/**
 * Ders API — kaynak: content/lessons altındaki MDX dosyaları.
 * Yeni ders = tek MDX dosyası (kaynak koduna dokunmaya gerek yok).
 */
export {
  tracks,
  getTrack,
  getLessons,
  getLesson,
  getLessonRecord,
  getAdjacent,
  getLessonGroups,
  allLessonParams,
  loadAllLessonRecords,
  toLesson,
} from "./load-content";
