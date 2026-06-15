# RestauranteTasteGo

Aplicación móvil desarrollada con **React Native** y **Expo**, orientada a la búsqueda de restaurantes cercanos, visualización de rutas, gestión de favoritos y experiencia de realidad aumentada para la visualización de platos.

## Configuración Inicial

### 1. Abrir el proyecto

Abre una terminal (CMD o PowerShell) y ubícate en la raíz del proyecto:

```
cd ruta/del/proyecto
```

### 2. Instalar dependencias

Instala las dependencias necesarias para ejecutar la aplicación:

```
npm install
```

Si se presentan errores relacionados con Expo o TypeScript, ejecuta además:

```
npm install expo
```

---

## Solución de errores de TypeScript

En algunas ocasiones Visual Studio Code puede mantener errores de TypeScript aunque las dependencias estén correctamente instaladas.

Para reiniciar el servidor de TypeScript:

1. Abre el proyecto en Visual Studio Code.
2. Presiona:

```
Ctrl + Shift + P
```

3. Escribe y selecciona:

```
TypeScript: Restart TS Server
```

4. Espera unos segundos hasta que Visual Studio Code vuelva a analizar el proyecto.

---

## Ejecutar la aplicación

Una vez verificadas las dependencias y corregidos los posibles errores de TypeScript, inicia Expo ejecutando:

```
npx expo start --clear
```

La opción `--clear` limpia la caché de Expo y evita problemas relacionados con compilaciones anteriores.


## Notas importantes

* Es necesario contar con conexión a internet para consultar información de restaurantes y mapas.
* Algunas funcionalidades requieren permisos de ubicación y cámara.
* Si la aplicación presenta errores inesperados, ejecutar nuevamente:

```
npx expo start --clear
```

o reinstalar dependencias mediante:

```
npm install
```
