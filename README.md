# adminweb

<p align="center">
  <img src="assets/images/Indemin-logo.png" alt="Logo de la aplicación" width="110" />
</p>

[![Node](https://img.shields.io/badge/Node-339933?style=for-the-badge&labelColor=14532d&logo=node.js&logoColor=white)](https://github.com/barriagada666-collab) [![Pages](https://img.shields.io/github/actions/workflow/status/barriagada666-collab/adminweb/static.yml?branch=main&label=Pages&logo=github&style=for-the-badge&labelColor=4f46e5)](https://github.com/barriagada666-collab/adminweb/actions/workflows/static.yml)

Panel web de administración para el sistema Indemin. Es un sitio **estático** (HTML, CSS y JavaScript vanilla) que sirve de frontend para gestionar usuarios y listas de verificación (checklists).

## Funcionalidades

- **Login** con correo y contraseña contra `POST http://localhost:5000/api/usuario`.
- Guardado del token y del correo en `localStorage`; opción "recordarme".
- Navegación a `pages/home.html` tras autenticarse.
- Pantallas para **crear, editar y eliminar checklists** y para **crear usuarios**.

## Tecnologías

- HTML5, CSS3 y JavaScript (sin framework ni etapa de compilación).
- Bootstrap 5.2.3, Font Awesome 6 y SweetAlert2 (vía CDN).
- GitHub Actions para despliegue en GitHub Pages (`.github/workflows/static.yml`).

## Ejecución local

El proyecto no tiene `package.json`: se sirve directamente como archivos estáticos.

```bash
cd adminweb
python3 -m http.server 8000
```

Abrir `http://localhost:8000`. El backend debe estar escuchando en `http://localhost:5000`; de lo contrario el login fallará.

## Despliegue

El workflow `Deploy static content to Pages` publica todo el repositorio en GitHub Pages cuando hay push a `main` o se dispara manualmente. Requiere tener GitHub Pages configurado con fuente "GitHub Actions".

## Estructura

```
index.html                  Login
pages/                      home, crear/editar/eliminar checklist, crear usuario
assets/css/                 estilos por pantalla + global.css
assets/js/                  lógica por pantalla + protected.js
assets/partials/navbar.html barra de navegación reutilizable
assets/images/              logos e iconos
```
