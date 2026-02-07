import { useState } from 'react'
import * as XLSX from 'xlsx'
import './ExcelUploader.css'

const ExcelUploader = ({ onDataLoaded }) => {
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setFileName(file.name)
    setLoading(true)
    setError(null)

    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const data = event.target.result
        const workbook = XLSX.read(data, { type: 'binary' })

        // Берем первый лист
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]

        // Конвертируем в JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet)

        // Преобразуем данные в нужный формат
        const events = parseExcelData(jsonData)

        onDataLoaded(events)
        setLoading(false)
      } catch (err) {
        console.error('Ошибка парсинга Excel:', err)
        setError('Не удалось прочитать файл. Проверьте формат данных.')
        setLoading(false)
      }
    }

    reader.onerror = () => {
      setError('Ошибка чтения файла')
      setLoading(false)
    }

    reader.readAsBinaryString(file)
  }

  const parseExcelData = (data) => {
    return data.map((row, index) => {
      // Парсим дату и время
      const startDateTime = parseExcelDateTime(row['Дата'], row['Время начала'] || row['Начало'])
      const endDateTime = parseExcelDateTime(row['Дата'], row['Время окончания'] || row['Окончание'] || row['Конец'])

      return {
        id: `excel-${index}`,
        title: row['Название'] || row['Мероприятие'] || row['Событие'] || '',
        description: row['Описание'] || '',
        start_time: startDateTime,
        end_time: endDateTime,
        speaker: row['Спикер'] || row['Преподаватель'] || '',
        location: row['Место'] || row['Аудитория'] || row['Локация'] || '',
        event_type: parseEventType(row['Тип'] || row['Категория'] || ''),
        max_participants: parseInt(row['Макс. участников'] || row['Количество мест']) || null,
        current_participants: parseInt(row['Зарегистрировано'] || row['Участников']) || 0
      }
    }).filter(event => event.title && event.start_time) // Фильтруем пустые строки
  }

  const parseExcelDateTime = (dateValue, timeValue) => {
    try {
      let date

      // Если дата в формате Excel (число)
      if (typeof dateValue === 'number') {
        date = XLSX.SSF.parse_date_code(dateValue)
        date = new Date(date.y, date.m - 1, date.d)
      } else if (typeof dateValue === 'string') {
        // Пробуем распарсить строку
        date = new Date(dateValue)
      } else {
        date = new Date()
      }

      // Парсим время
      if (timeValue) {
        let hours = 0, minutes = 0

        if (typeof timeValue === 'number') {
          // Время в формате Excel (дробное число)
          hours = Math.floor(timeValue * 24)
          minutes = Math.floor((timeValue * 24 * 60) % 60)
        } else if (typeof timeValue === 'string') {
          // Время в формате "HH:MM"
          const timeParts = timeValue.split(':')
          hours = parseInt(timeParts[0]) || 0
          minutes = parseInt(timeParts[1]) || 0
        }

        date.setHours(hours, minutes, 0, 0)
      }

      return date.toISOString()
    } catch (err) {
      console.error('Ошибка парсинга даты/времени:', err)
      return new Date().toISOString()
    }
  }

  const parseEventType = (typeString) => {
    const typeMap = {
      'лекция': 'lecture',
      'семинар': 'seminar',
      'воркшоп': 'workshop',
      'workshop': 'workshop',
      'нетворкинг': 'networking',
      'networking': 'networking',
      'конференция': 'conference',
      'conference': 'conference'
    }

    return typeMap[typeString.toLowerCase()] || 'lecture'
  }

  const downloadTemplate = () => {
    // Создаем шаблон Excel файла
    const templateData = [
      {
        'Дата': '2026-01-20',
        'Время начала': '10:00',
        'Время окончания': '12:00',
        'Название': 'Основы предпринимательства',
        'Описание': 'Введение в предпринимательскую деятельность',
        'Спикер': 'Иванов Петр Сергеевич',
        'Место': 'Аудитория 101',
        'Тип': 'Лекция',
        'Макс. участников': 50,
        'Зарегистрировано': 23
      },
      {
        'Дата': '2026-01-21',
        'Время начала': '14:00',
        'Время окончания': '16:00',
        'Название': 'Практика управления проектами',
        'Описание': 'Семинар по Agile и Scrum методологиям',
        'Спикер': 'Смирнова Анна Викторовна',
        'Место': 'Конференц-зал A',
        'Тип': 'Семинар',
        'Макс. участников': 30,
        'Зарегистрировано': 15
      }
    ]

    const ws = XLSX.utils.json_to_sheet(templateData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Расписание')

    // Устанавливаем ширину колонок
    ws['!cols'] = [
      { wch: 12 },  // Дата
      { wch: 12 },  // Время начала
      { wch: 12 },  // Время окончания
      { wch: 30 },  // Название
      { wch: 40 },  // Описание
      { wch: 25 },  // Спикер
      { wch: 20 },  // Место
      { wch: 12 },  // Тип
      { wch: 15 },  // Макс. участников
      { wch: 15 }   // Зарегистрировано
    ]

    XLSX.writeFile(wb, 'Шаблон_Расписание_TERRA.xlsx')
  }

  return (
    <div className="excel-uploader">
      <div className="uploader-container">
        <div className="uploader-header">
          <h3>Загрузка расписания из Excel</h3>
          <button className="template-button" onClick={downloadTemplate}>
            📥 Скачать шаблон
          </button>
        </div>

        <div className="upload-zone">
          <input
            type="file"
            id="excel-file"
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
            className="file-input"
          />
          <label htmlFor="excel-file" className="file-label">
            {loading ? (
              <div className="loading-state">
                <div className="small-loader"></div>
                <span>Загрузка...</span>
              </div>
            ) : fileName ? (
              <div className="file-selected">
                <span className="file-icon">📄</span>
                <span className="file-name">{fileName}</span>
                <span className="change-text">Нажмите для изменения</span>
              </div>
            ) : (
              <div className="upload-prompt">
                <span className="upload-icon">📁</span>
                <span className="upload-text">Выберите Excel файл</span>
                <span className="upload-hint">или перетащите его сюда</span>
              </div>
            )}
          </label>
        </div>

        {error && (
          <div className="upload-error">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <div className="uploader-info">
          <p className="info-title">Формат файла:</p>
          <ul className="info-list">
            <li>Колонки: Дата, Время начала, Время окончания, Название, Описание, Спикер, Место, Тип</li>
            <li>Дата в формате: ГГГГ-ММ-ДД (например, 2026-01-20)</li>
            <li>Время в формате: ЧЧ:ММ (например, 10:00)</li>
            <li>Тип: Лекция, Семинар, Воркшоп, Нетворкинг, Конференция</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ExcelUploader
