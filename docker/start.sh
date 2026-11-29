#!/bin/sh

set -e

cd /var/www/html

# Render provides PORT at runtime; the nginx template only interpolates that variable.
PORT="${PORT:-80}"
export PORT

envsubst '${PORT}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

composer install --no-dev --optimize-autoloader --no-interaction --no-progress
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force
php artisan db:seed --force

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

exec supervisord -c /etc/supervisor/conf.d/supervisord.conf
