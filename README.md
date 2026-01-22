1. Estructura del Proyecto
index.html: Estructura del formulario dividida en las 5 secciones requeridas por el Anexo I.

script.js: Lógica de validación, carga dinámica de datos (JSON) y definición de clases.

data.json: Origen de datos para todos los campos desplegables y multiselección.

2. Principios y Patrones Aplicados
Patrón Builder
Se ha utilizado el patrón Builder para la creación de la clase Alumno. Esto permite:

Separar la construcción compleja del objeto de su representación.

Encadenar métodos (fluent interface) para configurar las diferentes partes (Datos personales, Familiares, Dirección, Académicos y Médicos).

Uso de Prototipos (Prototype)
Siguiendo los requisitos técnicos, tanto la clase Alumno como AlumnoBuilder definen sus métodos a través del objeto prototype. Esto garantiza una gestión eficiente de la memoria y cumple con el estándar de programación solicitado.

Mejora de UX (Iniciativa)
En lugar de utilizar selectores múltiples nativos (que requieren el uso de la tecla Ctrl), se ha implementado la generación dinámica de Checkboxes para las secciones de Idiomas y Alergias, facilitando la interacción del usuario.

3. Validaciones Implementadas
NIF: Validación algorítmica completa (comprobación de letra mediante módulo 23).

Código Postal: Validación de formato numérico de 5 dígitos.

Campos Obligatorios: Validación nativa de HTML5 combinada con control de grupos de selección en JavaScript.

Cascada Anidada: Selección jerárquica obligatoria de País > Ciudad > Población.

