// One-command local start: checks Node, creates .env, installs deps if needed, runs Vite.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const MIN_NODE = 22
const root = join(import.meta.dirname, '..')
process.chdir(root)

const major = Number(process.versions.node.split('.')[0])
if (major < MIN_NODE) {
  console.error(
    `Cần Node.js ${String(MIN_NODE)}+ (đang dùng ${process.version}). Tải ở https://nodejs.org`,
  )
  process.exit(1)
}

function npm(...args) {
  const result = spawnSync('npm', args, { stdio: 'inherit', shell: true })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

if (!existsSync('.env')) {
  copyFileSync('.env.example', '.env')
  console.log('Đã tạo .env từ .env.example (BE: http://localhost:8080, Google mock bật).')
}

if (!existsSync('node_modules')) {
  console.log('Chưa có node_modules, đang chạy npm install...')
  npm('install')
}

npm('run', 'dev')
