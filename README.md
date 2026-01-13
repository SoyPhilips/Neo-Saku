# Neo-Saku

Neo-Saku es una plataforma avanzada de IA Vtuber diseñada para ofrecer una experiencia interactiva y dinámica. Utiliza el modelo de lenguaje Gemini de Google para generar respuestas carismáticas y un sistema de visualización 3D basado en modelos VRM para dar vida al personaje en tiempo real.

## Características Principales

- Integración Directa con Gemini API: Comunicación fluida y contextual utilizando los últimos modelos de inteligencia artificial de Google.
- Visualización 3D en Tiempo Real: Soporte para modelos VRM con animaciones y gestos sincronizados con las respuestas de la IA.
- Sistema de Emociones: Capacidad para interpretar y expresar estados de ánimo a través de etiquetas de animación dinámicas.
- Arquitectura Electron: Ejecución como aplicación de escritorio nativa, optimizada para rendimiento y baja latencia.

## Requisitos Previos

Antes de comenzar, asegúrese de tener instalado lo siguiente:

- Node.js (Versión 18 o superior)
- npm (Gestor de paquetes de Node)

## Configuración de la API Key

Para que el sistema de IA funcione correctamente, es estrictamente necesario contar con una clave de API de Google Gemini:

1. Obtenga su clave de API de forma gratuita en [Google AI Studio](https://aistudio.google.com/).
2. Una vez que inicie la aplicación, se le solicitará ingresar esta clave en la interfaz para habilitar la comunicación con Neo-Saku.

## Instalación

1. Clone el repositorio en su máquina local:
   ```bash
   git clone https://github.com/USUARIO/Neo-Saku.git
   ```

2. Acceda al directorio del proyecto:
   ```bash
   cd Neo-Saku
   ```

3. Instale las dependencias necesarias:
   ```bash
   npm install
   ```

## Ejecución del Proyecto

Para iniciar la aplicación en modo de desarrollo, ejecute el siguiente comando:

```bash
npm run dev
```

Este comando iniciará el servidor de desarrollo de Vite y lanzará la ventana de Electron automáticamente.

## Tecnologías Utilizadas

- React: Biblioteca principal para la interfaz de usuario.
- TypeScript: Lenguaje de programación para un desarrollo robusto y tipado.
- Vite: Herramienta de construcción ultra rápida para el frontend.
- Electron: Framework para la creación de aplicaciones de escritorio multiplataforma.
- Three.js & @pixiv/three-vrm: Renderizado y control de modelos 3D VRM.
- Google Generative AI: Backend de inteligencia artificial para procesamiento de lenguaje natural.

## Contribución

Si desea contribuir al desarrollo de Neo-Saku, por favor siga estos pasos:

1. Realice un Fork del proyecto.
2. Cree una nueva rama para su funcionalidad (`git checkout -b feature/NuevaFuncionalidad`).
3. Realice sus cambios y haga un commit (`git commit -m 'Añadir nueva funcionalidad'`).
4. Envíe sus cambios a su rama (`git push origin feature/NuevaFuncionalidad`).
5. Abra un Pull Request.

## Licencia

Este proyecto está bajo la Licencia MIT. Para más detalles, consulte el archivo LICENSE si está disponible.
