// GitHub Pages üçün statik demo: layihənin surətini .pages/ qovluğunda qurur, nəticə .pages/out-dadır.
import { execSync } from 'node:child_process'
import { cpSync, mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '/ordubad-emlak'
const site = process.env.NEXT_PUBLIC_SITE_URL ?? `https://sadiqsadiqli.github.io${base}`
rmSync('.pages', { recursive: true, force: true }); mkdirSync('.pages')
for (const f of ['app', 'components', 'lib', 'package.json', 'postcss.config.mjs', 'tsconfig.json']) cpSync(f, `.pages/${f}`, { recursive: true })
for (const f of ['api', 'auth', 'admin', 'kabinet', 'giris']) rmSync(`.pages/app/${f}`, { recursive: true, force: true }) // server tələb edən hissələr
for (const f of readdirSync('pages-demo')) cpSync(`pages-demo/${f}`, `.pages/${f}`, { recursive: true })
rmSync('.pages/components/confirm-delete.tsx'); rmSync('.pages/components/owner-row.tsx')
symlinkSync(resolve('node_modules'), '.pages/node_modules', 'junction')
execSync('npx next build --webpack', { cwd: '.pages', stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_STATIC: '1', NEXT_PUBLIC_BASE_PATH: base, NEXT_PUBLIC_SITE_URL: site, NEXT_PUBLIC_SUPABASE_URL: '', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: '' } })
writeFileSync('.pages/out/.nojekyll', '')
