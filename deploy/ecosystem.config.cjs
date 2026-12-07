// pm2 sozlamasi: serverda `pm2 start deploy/ecosystem.config.cjs`
// Port 3010: serverdagi boshqa saytlar (ezone, izlan) bilan to'qnashmasligi uchun.
module.exports = {
  apps: [
    {
      name: 'adax',
      cwd: __dirname + '/..',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3010 -H 127.0.0.1',
      env: { NODE_ENV: 'production', NODE_OPTIONS: '--no-deprecation' },
      max_memory_restart: '700M',
      instances: 1, // SQLite: bitta jarayon
      autorestart: true,
    },
  ],
}
