# LOCK IN. — Let's make things bloom.

App personal y sencilla para registrar hábitos, ver tu progreso y hacer crecer una florería pixel art.

## Qué hace
- **Hoy:** tus 8 hábitos con un toque. Algunos aceptan un dato (horas de sueño, páginas, minutos) y una nota. Si llegas a la meta (ej. 7 h de sueño) se marca solo. Puedes ir a días anteriores con las flechas.
- **Progreso:** cumplimiento del mes y la semana, racha, calendario de colores, últimas 8 semanas y avance por hábito.
- **Florería:** 5 etapas que se desbloquean con días consistentes acumulados (5 de 8 hábitos). Nunca retrocede.
- **Racha sin culpa:** un día fallado por semana no la rompe.

## Puesta en marcha (una sola vez)
1. **Supabase:** crea un proyecto gratis. Abre *SQL Editor → New query*, pega todo `supabase/schema.sql` y toca *Run*.
2. **Tu usuaria:** en *Authentication → Users → Add user → Create new user*, escribe tu correo y contraseña y marca *Auto Confirm User*.
3. **Cerrar registros nuevos:** en *Authentication → Sign In / Providers*, desactiva *Allow new users to sign up*. Así solo tú puedes entrar.
4. **Vercel:** importa este repositorio y agrega las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Project URL y clave publishable/anon). **Nunca** la clave service_role/secret.
5. **iPhone:** abre el enlace en Safari → Compartir → *Agregar a pantalla de inicio*.

## Para desarrollar
```
npm install
npm run demo     # datos de ejemplo, no guarda nada
npm run dev      # con tu Supabase (.env.local, ver .env.example)
npm test
```

## Privacidad
Cada fila está protegida con Row Level Security: solo tu cuenta puede leerla o cambiarla. No hay analítica externa.
