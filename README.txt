AMIGO SECRETO - INSTRUCCIONES DE INSTALACIÓN
============================================

ARCHIVOS
- index.html: formulario y panel de administración.
- styles.css: diseño adaptable a celulares y computadoras.
- app.js: lógica del sitio y conexión con Apps Script.
- Code.gs: backend que guarda/consulta datos en Google Sheets.

PARTE A. CREAR LA BASE DE DATOS
1. Entra a https://sheets.google.com e inicia sesión.
2. Crea una hoja de cálculo nueva. Ponle, por ejemplo, "Amigo Secreto".
3. En la hoja: Extensiones > Apps Script.
4. Borra el código de ejemplo y pega TODO el contenido de Code.gs.
5. Guarda el proyecto.
6. En el selector de funciones, elige setup y pulsa Ejecutar.
7. Autoriza los permisos solicitados. Regresa a la hoja y verifica que exista la pestaña "Respuestas".

PARTE B. CONFIGURAR LA CONTRASEÑA DE ADMINISTRADORA
1. En Apps Script abre Configuración del proyecto (ícono de engranaje).
2. Busca "Propiedades del script" y pulsa "Añadir propiedad del script".
3. Nombre: ADMIN_PASSWORD
4. Valor: crea una contraseña larga, única y difícil de adivinar.
5. Guarda.

PARTE C. PUBLICAR EL BACKEND
1. En Apps Script pulsa Implementar > Nueva implementación.
2. Selecciona tipo: Aplicación web.
3. Ejecutar como: Yo.
4. Quién tiene acceso: Cualquier persona.
5. Pulsa Implementar y autoriza si lo solicita.
6. Copia la URL que termina en /exec. No uses la URL /dev.

IMPORTANTE: la aplicación web debe estar disponible para "Cualquier persona" para que las participantes puedan guardar sus respuestas sin iniciar sesión en Google. La hoja de cálculo no debe compartirse públicamente. Mantén la contraseña de administradora en privado.

PARTE D. CONECTAR LA PÁGINA
1. Abre app.js.
2. Reemplaza:
   const API_URL = "PEGA_AQUI_TU_URL_DE_APPS_SCRIPT";
   por la URL /exec que copiaste, manteniendo las comillas.
3. Guarda los cambios.

PARTE E. SUBIR A GITHUB PAGES
1. Crea un repositorio en GitHub, por ejemplo: amigo-secreto.
2. Sube index.html, styles.css y app.js a la raíz del repositorio.
   (Code.gs y README.txt son para configuración; no es necesario publicarlos en la web.)
3. En el repositorio entra a Settings > Pages.
4. En "Build and deployment", selecciona "Deploy from a branch".
5. Selecciona la rama main y la carpeta /(root). Pulsa Save.
6. Espera a que GitHub Pages publique el sitio y abre el enlace que te proporcione.

PRUEBAS ANTES DE COMPARTIR
- Abre la web y registra una ficha de prueba.
- Comprueba que aparece una fila nueva en la pestaña Respuestas.
- Intenta actualizar esa ficha con el mismo nombre y PIN.
- Prueba un PIN incorrecto para verificar que no permita modificarla.
- Entra al panel de administración con la contraseña y consulta la ficha.
- Prueba desde un celular o una ventana incógnita.

NOTAS DE SEGURIDAD Y PRIVACIDAD
- Las respuestas personales se devuelven al panel solo después de validar la contraseña en Apps Script.
- Cada participante usa un PIN de 4 a 8 dígitos para actualizar su propia ficha. No lo compartas.
- No compartas la hoja de cálculo ni la contraseña de administradora.
- El enlace de Apps Script es público porque recibe los formularios; eso no significa que la hoja sea pública.
- Este proyecto es una solución sencilla para un evento pequeño. Para información especialmente sensible o controles de acceso más estrictos, conviene usar autenticación individual.
- Apps Script y Google pueden mostrar pantallas de autorización o restricciones según la cuenta y la configuración de Workspace.

SOLUCIÓN DE PROBLEMAS
- "Falta configurar ADMIN_PASSWORD": revisa las propiedades del script.
- "No existe la pestaña Respuestas": ejecuta setup().
- Error de conexión: confirma que pegaste la URL /exec y que la implementación está activa.
- Si modificas Code.gs después de publicar, entra a Implementar > Administrar implementaciones > Editar y crea una nueva versión.
- Si modificas index.html, styles.css o app.js, vuelve a subir los archivos al repositorio.
