# Скрипт деплоя: сборка и запуск продакшн-сборки в Docker на 80 порту.
# Доступна с телефона по LAN: http://<IP-вашего-ПК>
docker build -t grasp-ui .
docker run -d --name grasp-ui -p 80:80 --restart unless-stopped grasp-ui