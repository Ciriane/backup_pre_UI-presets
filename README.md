# DIY Guided App (Next.js)

Aplicación MVP en Next.js/React para proyectos DIY con:

- Creación de proyectos.
- Captura de perfil del objeto/producto.
- Ejecución de compatibilidad con veredicto y campos faltantes.
- Consulta de ofertas y tiendas cercanas.
- Reporte de incidentes.

## Ejecutar

En la carpeta donde está **`package.json`** (esta carpeta del proyecto):

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Si tu terminal está **un nivel arriba** (por ejemplo solo `...\diy_hobby-main` sin entrar al subdirectorio), ejecuta `cd diy_hobby-main` antes, o desde esa raíz usa en PowerShell `.\run-dev.ps1` (script que delega al proyecto).

## Internal review — ver en modo desarrollo

Para revisar la app en local (modo desarrollo):

1. **Requisitos:** Node.js 18+ y npm (o instalar desde [nodejs.org](https://nodejs.org)).
2. **Instalar dependencias** (solo la primera vez):
   ```bash
   npm install
   ```
3. **Arrancar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
4. **Abrir en el navegador:** [http://localhost:3000](http://localhost:3000).

En Windows también puedes ejecutar `.\run-dev.ps1` en PowerShell desde la raíz del proyecto (instala dependencias si faltan y arranca el servidor).

## API cubierta

- `POST /api/v1/projects`
- `GET/PATCH /api/v1/projects/:projectId`
- `PUT /api/v1/projects/:projectId/product`
- `POST /api/v1/projects/:projectId/compatibility-runs`
- `GET /api/v1/offers`
- `POST /api/v1/checkouts`
- `GET /api/v1/places/nearby`
- `POST /api/v1/incidents`
