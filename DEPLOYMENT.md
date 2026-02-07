# Развертывание приложения TERRA Schedule

Это руководство покажет, как развернуть приложение расписания TERRA на различных платформах.

## Vercel (рекомендуется)

Vercel - идеальное решение для развертывания React приложений на Vite.

### Шаги:

1. Установите Vercel CLI:
```bash
npm install -g vercel
```

2. Войдите в аккаунт:
```bash
vercel login
```

3. Разверните проект:
```bash
vercel
```

4. Добавьте переменные окружения в настройках проекта Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Через веб-интерфейс:

1. Зайдите на [vercel.com](https://vercel.com)
2. Нажмите "New Project"
3. Импортируйте ваш Git репозиторий
4. Vercel автоматически определит Vite
5. Добавьте переменные окружения
6. Нажмите "Deploy"

## Netlify

Netlify также отлично подходит для статических сайтов на React.

### Шаги:

1. Создайте файл `netlify.toml` в корне проекта:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

2. Через CLI:
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

3. Через веб-интерфейс:
   - Зайдите на [netlify.com](https://netlify.com)
   - Импортируйте репозиторий
   - Добавьте переменные окружения
   - Deploy

## GitHub Pages

Для развертывания на GitHub Pages:

1. Установите `gh-pages`:
```bash
npm install --save-dev gh-pages
```

2. Добавьте в `package.json`:
```json
{
  "homepage": "https://yourusername.github.io/business-school-schedule",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

3. Обновите `vite.config.js`:
```javascript
export default defineConfig({
  base: '/business-school-schedule/',
  plugins: [react()],
})
```

4. Разверните:
```bash
npm run deploy
```

## Самостоятельный хостинг (VPS/Dedicated Server)

Для развертывания на собственном сервере:

### С использованием Nginx:

1. Соберите проект:
```bash
npm run build
```

2. Скопируйте содержимое папки `dist` на сервер

3. Настройте Nginx:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/terra-schedule/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Кеширование статических ресурсов
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

4. Перезапустите Nginx:
```bash
sudo systemctl restart nginx
```

### С использованием Docker:

1. Создайте `Dockerfile`:
```dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

2. Создайте `nginx.conf`:
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

3. Соберите и запустите:
```bash
docker build -t terra-schedule .
docker run -p 80:80 terra-schedule
```

## Переменные окружения

Не забудьте настроить переменные окружения на всех платформах:

- `VITE_SUPABASE_URL` - URL вашего Supabase проекта
- `VITE_SUPABASE_ANON_KEY` - Анонимный ключ Supabase

**ВАЖНО:** Никогда не коммитьте файл `.env` в Git!

## Оптимизация production сборки

Перед развертыванием убедитесь, что:

1. Все изображения оптимизированы
2. Используется минификация кода (включено в Vite по умолчанию)
3. Настроено кеширование статических ресурсов
4. HTTPS включен (критично для работы с Supabase)

## Мониторинг

Рекомендуемые сервисы для мониторинга:

- **Sentry** - отслеживание ошибок
- **Google Analytics** - аналитика посещений
- **Vercel Analytics** - если используете Vercel

## Поддержка

При возникновении проблем с развертыванием:

1. Проверьте логи сборки
2. Убедитесь, что переменные окружения настроены правильно
3. Проверьте, что Supabase проект доступен
4. Убедитесь, что все зависимости установлены

Для получения помощи обратитесь к команде разработки TERRA.
