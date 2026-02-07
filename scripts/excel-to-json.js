import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Путь к Excel файлу
const excelFilePath = path.join(__dirname, '../data/events.xlsx');
// Путь для сохранения JSON
const jsonFilePath = path.join(__dirname, '../src/data/events.json');

function parseExcelDateTime(dateValue, timeValue) {
  try {
    let date;

    // Если дата в формате Excel (число)
    if (typeof dateValue === 'number') {
      const excelDate = XLSX.SSF.parse_date_code(dateValue);
      date = new Date(excelDate.y, excelDate.m - 1, excelDate.d);
    } else if (typeof dateValue === 'string') {
      date = new Date(dateValue);
    } else {
      date = new Date();
    }

    // Парсим время
    if (timeValue) {
      let hours = 0, minutes = 0;

      if (typeof timeValue === 'number') {
        hours = Math.floor(timeValue * 24);
        minutes = Math.floor((timeValue * 24 * 60) % 60);
      } else if (typeof timeValue === 'string') {
        const timeParts = timeValue.split(':');
        hours = parseInt(timeParts[0]) || 0;
        minutes = parseInt(timeParts[1]) || 0;
      }

      date.setHours(hours, minutes, 0, 0);
    }

    return date.toISOString();
  } catch (err) {
    console.error('Ошибка парсинга даты/времени:', err);
    return new Date().toISOString();
  }
}

function parseEventType(typeString) {
  if (!typeString) return 'lecture';

  const typeMap = {
    'лекция': 'lecture',
    'семинар': 'seminar',
    'воркшоп': 'workshop',
    'workshop': 'workshop',
    'нетворкинг': 'networking',
    'networking': 'networking',
    'конференция': 'conference',
    'conference': 'conference'
  };

  return typeMap[typeString.toLowerCase()] || 'lecture';
}

function convertExcelToJSON() {
  try {
    console.log('Читаем Excel файл:', excelFilePath);

    // Проверяем существование файла
    if (!fs.existsSync(excelFilePath)) {
      console.error(`Файл ${excelFilePath} не найден!`);
      console.log('Создайте файл data/events.xlsx с расписанием');
      process.exit(1);
    }

    // Читаем Excel файл
    const workbook = XLSX.readFile(excelFilePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Конвертируем в JSON
    const rawData = XLSX.utils.sheet_to_json(worksheet);

    console.log(`Найдено ${rawData.length} строк в Excel`);

    // Преобразуем данные
    const events = rawData.map((row, index) => {
      const startDateTime = parseExcelDateTime(
        row['Дата'],
        row['Время начала'] || row['Начало']
      );
      const endDateTime = parseExcelDateTime(
        row['Дата'],
        row['Время окончания'] || row['Окончание'] || row['Конец']
      );

      return {
        id: `event-${index + 1}`,
        title: row['Название'] || row['Мероприятие'] || row['Событие'] || '',
        description: row['Описание'] || '',
        start_time: startDateTime,
        end_time: endDateTime,
        speaker: row['Спикер'] || row['Преподаватель'] || '',
        location: row['Место'] || row['Аудитория'] || row['Локация'] || '',
        event_type: parseEventType(row['Тип'] || row['Категория'] || ''),
        max_participants: parseInt(row['Макс. участников'] || row['Количество мест']) || null,
        current_participants: parseInt(row['Зарегистрировано'] || row['Участников']) || 0
      };
    }).filter(event => event.title); // Убираем пустые строки

    console.log(`Преобразовано ${events.length} мероприятий`);

    // Создаем папку data если не существует
    const dataDir = path.join(__dirname, '../src/data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Сохраняем JSON
    fs.writeFileSync(jsonFilePath, JSON.stringify(events, null, 2), 'utf8');

    console.log('✅ JSON файл успешно создан:', jsonFilePath);
    console.log(`📝 Записано ${events.length} мероприятий`);

  } catch (error) {
    console.error('❌ Ошибка конвертации:', error.message);
    process.exit(1);
  }
}

// Запускаем конвертацию
convertExcelToJSON();
