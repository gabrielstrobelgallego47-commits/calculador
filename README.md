# Calculadoras financieras

Web estática sin dependencias. `node construir.js https://dominio carpeta` genera una página por calculadora, el sitemap y robots.txt.

- `base.js`: fórmulas comunes y datos fiscales. `c1.js` a `c4.js`: las calculadoras.
- `mercado.js`: datos de mercado con fecha y fuente, y en qué campos se ofrecen.
- `api/mercado.js`: función de Vercel que trae los últimos datos del BCE, el Banco de España y el INE.
- `pruebas/`: `node pruebas/run.js` comprueba las fórmulas; el resto necesita Playwright.
- `enlaces.js`: enlaces propios o de afiliado.

En Vercel basta con importar el repositorio: `vercel.json` ya tiene la configuración. El dominio se toma del proyecto; para fijar otro, crea la variable `DOMINIO` (por ejemplo, `https://midominio.com`).
