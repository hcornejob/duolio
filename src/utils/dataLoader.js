const VALID_EXERCISE_TYPES = new Set([
  'multiple_choice',
  'word_order',
  'match_pairs',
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
    });
  });

  return data;
}

/**
 * Carga y valida dinámicamente la unidad JSON (ej. unidad_01_en.json) sin caché HTTP.
 */
export async function loadUnitData(url = '/unidad_01_en.json') {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(
      `No se pudo cargar ${url} (HTTP ${response.status}).`
    );
  }
  const json = await response.json();
  return validateUnitData(json);
}
