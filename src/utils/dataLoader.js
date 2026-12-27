const VALID_EXERCISE_TYPES = new Set([
  'multiple_choice',
  'word_order',
  'match_pairs',
  'speak',
]);

/**
 * Valida la estructura de la unidad según schema.json.
 * Lanza un error descriptivo si falta algún campo obligatorio.
 */
export function validateUnitData(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('El archivo JSON de la unidad no es un objeto válido.');
  }

  for (const field of ['unit_id', 'title', 'language']) {
    if (typeof data[field] !== 'string' || !data[field].trim()) {
      throw new Error(`Falta el campo obligatorio "${field}" en la unidad.`);
    }
  }

  if (!Array.isArray(data.lessons) || data.lessons.length === 0) {
    throw new Error('La unidad debe incluir al menos una lección en "lessons".');
  }

  data.lessons.forEach((lesson, lessonIndex) => {
    if (!lesson || typeof lesson !== 'object') {
      throw new Error(`La lección #${lessonIndex + 1} no es válida.`);
    }
    if (typeof lesson.lesson_id !== 'string' || !lesson.lesson_id.trim()) {
      throw new Error(`Falta "lesson_id" en la lección #${lessonIndex + 1}.`);
    }
    if (typeof lesson.title !== 'string' || !lesson.title.trim()) {
      throw new Error(`Falta "title" en la lección "${lesson.lesson_id}".`);
    }
    if (!Array.isArray(lesson.exercises) || lesson.exercises.length === 0) {
      throw new Error(
        `La lección "${lesson.lesson_id}" debe tener al menos un ejercicio.`
      );
    }

    lesson.exercises.forEach((ex, exIndex) => {
      if (!ex || typeof ex !== 'object') {
        throw new Error(
          `El ejercicio #${exIndex + 1} de "${lesson.lesson_id}" no es válido.`
        );
      }
      if (typeof ex.id !== 'string' || !ex.id.trim()) {
        throw new Error(
          `Falta "id" en el ejercicio #${exIndex + 1} de "${lesson.lesson_id}".`
        );
      }
      if (!VALID_EXERCISE_TYPES.has(ex.type)) {
        throw new Error(
          `Tipo de ejercicio no soportado ("${ex.type}") en "${ex.id}".`
        );
      }
      if (typeof ex.prompt !== 'string' || !ex.prompt.trim()) {
        throw new Error(`Falta "prompt" en el ejercicio "${ex.id}".`);
      }

      if (ex.type === 'multiple_choice') {
        if (!Array.isArray(ex.options) || ex.options.length < 2) {
          throw new Error(
            `El ejercicio "${ex.id}" requiere un arreglo "options".`
          );
        }
        if (typeof ex.correct_answer !== 'string' || !ex.correct_answer) {
          throw new Error(
            `El ejercicio "${ex.id}" requiere "correct_answer".`
          );
        }
      }

      if (ex.type === 'word_order') {
        if (!Array.isArray(ex.words) || ex.words.length === 0) {
          throw new Error(
            `El ejercicio "${ex.id}" requiere un arreglo "words".`
          );
        }
        if (typeof ex.correct_answer !== 'string' || !ex.correct_answer) {
          throw new Error(
            `El ejercicio "${ex.id}" requiere "correct_answer".`
          );
        }
      }

      if (ex.type === 'match_pairs') {
        if (!Array.isArray(ex.pairs) || ex.pairs.length === 0) {
          throw new Error(
            `El ejercicio "${ex.id}" requiere un arreglo "pairs".`
          );
        }
        ex.pairs.forEach((pair, pairIdx) => {
          if (
            !pair ||
            typeof pair.left !== 'string' ||
            typeof pair.right !== 'string'
          ) {
            throw new Error(
              `La pareja #${pairIdx + 1} en "${ex.id}" debe tener "left" y "right".`
            );
          }
        });
      }

      if (ex.type === 'speak') {
        if (typeof ex.audio_text !== 'string' || !ex.audio_text.trim()) {
          throw new Error(
            `El ejercicio "${ex.id}" requiere un string no vacío en "audio_text".`
          );
        }
        if (ex.translation !== undefined && typeof ex.translation !== 'string') {
          throw new Error(
            `El campo opcional "translation" en "${ex.id}" debe ser un string.`
          );
        }
      }
    });
  });

  return data;
}

function buildDataUrl(relativePath) {
  if (/^https?:\/\//i.test(relativePath) || relativePath.startsWith('/')) {
    return relativePath;
  }
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}data/${cleanPath}`;
}

/**
 * Valida la estructura del catálogo courses.json.
 */
export function validateCoursesCatalog(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('El archivo courses.json no es un objeto válido.');
  }
  if (!Array.isArray(data.courses) || data.courses.length === 0) {
    throw new Error('El catálogo courses.json debe incluir al menos un curso.');
  }

  data.courses.forEach((course, courseIdx) => {
    if (!course || typeof course !== 'object') {
      throw new Error(`El curso #${courseIdx + 1} no es válido.`);
    }
    if (typeof course.languageId !== 'string' || !course.languageId.trim()) {
      throw new Error(`Falta "languageId" en el curso #${courseIdx + 1}.`);
    }
    if (typeof course.language !== 'string' || !course.language.trim()) {
      throw new Error(
        `Falta "language" en el curso "${course.languageId}".`
      );
    }
    if (!Array.isArray(course.units)) {
      throw new Error(
        `El curso "${course.languageId}" debe incluir un arreglo "units".`
      );
    }
    course.units.forEach((unitMeta, unitIdx) => {
      if (!unitMeta || typeof unitMeta !== 'object') {
        throw new Error(
          `La unidad #${unitIdx + 1} del curso "${course.languageId}" no es válida.`
        );
      }
      for (const field of ['unit_id', 'title', 'file']) {
        if (typeof unitMeta[field] !== 'string' || !unitMeta[field].trim()) {
          throw new Error(
            `Falta "${field}" en la unidad #${unitIdx + 1} del curso "${course.languageId}".`
          );
        }
      }
    });
  });

  return data;
}

/**
 * Carga y valida el catálogo public/data/courses.json sin caché HTTP.
 */
export async function loadCoursesCatalog() {
  const url = buildDataUrl('courses.json');
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${url} (HTTP ${response.status}).`);
  }
  const json = await response.json();
  return validateCoursesCatalog(json);
}

/**
 * Carga y valida dinámicamente la unidad JSON (ej. "units/en_u1.json") sin caché HTTP.
 */
export async function loadUnitData(fileOrUrl = 'units/en_u1.json') {
  const url = buildDataUrl(fileOrUrl);
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(
      `No se pudo cargar ${url} (HTTP ${response.status}).`
    );
  }
  const json = await response.json();
  return validateUnitData(json);
}
