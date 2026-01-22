/**
 * CLASES Y PROTOTIPOS
 * Definimos la estructura del objeto Alumno mediante una función constructora.
 */
function Alumno() {
    this.datosPersonales = {}; // Objeto para guardar nombre, apellidos, NIF, etc.
    this.familiares = [];      // Array para almacenar los objetos de familiares asociados.
    this.direccion = {};       // Objeto para la calle, ciudad, país y CP.
    this.academicos = {};      // Objeto para estudios previos y nivel solicitado.
    this.medicos = {};         // Objeto para alergias y medicación.
}

// PROTOTIPO: Añadimos la función al prototipo para que todas las instancias de Alumno
// compartan el mismo método en memoria, optimizando el rendimiento.
Alumno.prototype.obtenerHTMLResumen = function() {
    const f = this.familiares[0]; // Extraemos el primer familiar para mostrarlo en el modal.
    return `
        <div class="resumen-section">
            <h6 class="text-primary fw-bold text-uppercase small">Estudiante</h6>
            <p class="mb-1"><strong>${this.datosPersonales.nombre} ${this.datosPersonales.apellidos}</strong> (${this.datosPersonales.nif})</p>
            <p class="small text-muted">Idiomas: ${this.datosPersonales.idiomas.join(', ') || 'Ninguno'}</p>
        </div>
        <div class="resumen-section">
            <h6 class="text-secondary fw-bold text-uppercase small">Responsable</h6>
            <p class="mb-0">${f.nombre} ${f.apellidos} - ${f.profesion}</p>
        </div>
        <div class="resumen-section">
            <h6 class="text-success fw-bold text-uppercase small">Dirección</h6>
            <p class="small mb-0">${this.direccion.calle}, ${this.direccion.poblacion} (${this.direccion.pais})</p>
        </div>
    `;
};

/**
 * PATRÓN BUILDER
 * Clase encargada de la construcción paso a paso del objeto Alumno.
 */
function AlumnoBuilder() {
    this.alumno = new Alumno(); // Crea la instancia base de Alumno.
}

// setDatosPersonales: Asigna la info personal y retorna 'this' para permitir encadenar métodos.
AlumnoBuilder.prototype.setDatosPersonales = function(nombre, apellidos, nif, lengua, idiomas) {
    this.alumno.datosPersonales = { nombre, apellidos, nif, lengua, idiomas };
    return this;
};

AlumnoBuilder.prototype.setFamiliar = function(datosFam) {
    this.alumno.familiares.push(datosFam);
    return this;
};

AlumnoBuilder.prototype.setDireccion = function(pais, ciudad, poblacion, calle, cp) {
    this.alumno.direccion = { pais, ciudad, poblacion, calle, cp };
    return this;
};

AlumnoBuilder.prototype.setAcademicos = function(col, nivelA, idiomas, nivelS) {
    this.alumno.academicos = { colegio: col, nivelAlc: nivelA, idiomas: idiomas, nivelSoli: nivelS };
    return this;
};

AlumnoBuilder.prototype.setMedicos = function(alergias, medicacion) {
    this.alumno.medicos = { alergias, medicacion };
    return this;
};

// build: Es el paso final que devuelve el objeto Alumno completamente configurado.
AlumnoBuilder.prototype.build = function() {
    return this.alumno;
};

/**
 * LÓGICA DE CARGA Y EVENTOS
 */
let db = {}; // Variable global que actuará como base de datos local tras cargar el JSON.

// crearCheckboxes: Genera dinámicamente el HTML de los checkboxes según los datos del JSON.
function crearCheckboxes(containerId, lista, nombreGrupo) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = ''; 
    lista.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'form-check form-check-inline mb-2';
        div.innerHTML = `
            <input class="form-check-input check-${nombreGrupo}" type="checkbox" value="${item}" id="${nombreGrupo}-${index}">
            <label class="form-check-label small" for="${nombreGrupo}-${index}">${item}</label>
        `;
        container.appendChild(div);
    });
}

// validarNIF: Algoritmo para verificar que la letra del DNI/NIF sea correcta (Módulo 23).
function validarNIF(nif) {
    const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
    if (!/^\d{8}[A-Z]$/i.test(nif)) return false; // Formato básico: 8 dígitos + 1 letra.
    const num = parseInt(nif.substring(0, 8), 10);
    return nif.charAt(8).toUpperCase() === letras.charAt(num % 23);
}

// cargarDatos: Función asíncrona que usa Fetch para leer el archivo externo de configuración.
async function cargarDatos() {
    try {
        const res = await fetch('data.json');
        db = await res.json();
        
        // Función interna para poblar los elementos <select> de forma genérica.
        const llenarSelect = (id, lista) => {
            const sel = document.getElementById(id);
            if (!sel) return;
            sel.innerHTML = '<option value="">Seleccione...</option>';
            lista.forEach(i => {
                const o = document.createElement('option');
                o.value = o.textContent = i;
                sel.appendChild(o);
            });
        };

        // Poblado de datos iniciales desde el objeto 'db'.
        llenarSelect('lenguaMaterna', db.idiomas);
        llenarSelect('fProfesion', db.profesiones);
        llenarSelect('fLengua', db.idiomas);
        llenarSelect('nivelAlcanzado', db.nivelesEstudio);
        llenarSelect('nivelSolicitado', db.nivelesEstudio);
        llenarSelect('pais', db.ubicaciones.map(u => u.pais));

        // flatMap se usa para obtener una lista plana de todas las ciudades de todos los países.
        const todasCiudades = db.ubicaciones.flatMap(p => p.ciudades.map(c => c.nombre));
        llenarSelect('fCiudadNac', todasCiudades);

        // Generación de los grupos de checkboxes.
        crearCheckboxes('container-idiomasConocidos', db.idiomas, 'alumno-ids');
        crearCheckboxes('container-fIdiomas', db.idiomas, 'familiar-ids');
        crearCheckboxes('container-idiomasEstudiados', db.idiomas, 'acad-ids');
        crearCheckboxes('container-alergias', db.alergias, 'med-ids');

        configurarUbicaciones();
    } catch (err) { console.error("Error", err); }
}

// configurarUbicaciones: Escucha cambios en País/Ciudad para actualizar los selects en cascada.
function configurarUbicaciones() {
    const pSel = document.getElementById('pais');
    const cSel = document.getElementById('ciudad');
    const bSel = document.getElementById('poblacion');

    pSel.addEventListener('change', () => {
        const p = db.ubicaciones.find(x => x.pais === pSel.value);
        cSel.innerHTML = '<option value="">Ciudad...</option>';
        bSel.disabled = true; // Bloquea población hasta elegir ciudad.
        if (p) {
            p.ciudades.forEach(c => {
                const o = document.createElement('option');
                o.value = o.textContent = c.nombre;
                cSel.appendChild(o);
            });
            cSel.disabled = false; // Desbloquea ciudades.
        }
    });

    cSel.addEventListener('change', () => {
        const p = db.ubicaciones.find(x => x.pais === pSel.value);
        const c = p.ciudades.find(x => x.nombre === cSel.value);
        bSel.innerHTML = '<option value="">Población...</option>';
        if (c) {
            c.poblaciones.forEach(pop => {
                const o = document.createElement('option');
                o.value = o.textContent = pop;
                bSel.appendChild(o);
            });
            bSel.disabled = false;
        }
    });
}

// Evento principal de envío del formulario.
document.getElementById('formAlumno').addEventListener('submit', function(e) {
    e.preventDefault(); // Detiene el envío real para procesarlo con JS.
    
    const nifA = document.getElementById('nif');
    const nifF = document.getElementById('fNif');
    const cp = document.getElementById('cp');
    let ok = true;

    // Validación manual de NIFs y Código Postal mediante setCustomValidity.
    if (!validarNIF(nifA.value)) { nifA.setCustomValidity("Invalid"); ok = false; } else nifA.setCustomValidity("");
    if (!validarNIF(nifF.value)) { nifF.setCustomValidity("Invalid"); ok = false; } else nifF.setCustomValidity("");
    if (!/^\d{5}$/.test(cp.value)) { cp.setCustomValidity("Invalid"); ok = false; } else cp.setCustomValidity("");

    // Array.from transforma el NodeList de checkboxes marcados en un array simple de strings.
    const idsAlumno = Array.from(document.querySelectorAll('.check-alumno-ids:checked')).map(c => c.value);
    const idsFam = Array.from(document.querySelectorAll('.check-familiar-ids:checked')).map(c => c.value);
    const idsAcad = Array.from(document.querySelectorAll('.check-acad-ids:checked')).map(c => c.value);

    // Validación de que al menos un checkbox esté marcado en grupos críticos.
    if (idsAlumno.length === 0 || idsFam.length === 0 || idsAcad.length === 0) {
        alert("Selecciona al menos un idioma en las secciones obligatorias.");
        ok = false;
    }

    // checkValidity comprueba si todos los campos 'required' están llenos.
    if (this.checkValidity() && ok) {
        // Ejecución del patrón Builder encadenando todos los valores del formulario.
        const builder = new AlumnoBuilder();
        const alumnoObj = builder
            .setDatosPersonales(document.getElementById('nombre').value, document.getElementById('apellidos').value, nifA.value, document.getElementById('lenguaMaterna').value, idsAlumno)
            .setFamiliar({
                nombre: document.getElementById('fNombre').value,
                apellidos: document.getElementById('fApellidos').value,
                nif: nifF.value,
                profesion: document.getElementById('fProfesion').value,
                ciudadNac: document.getElementById('fCiudadNac').value,
                lengua: document.getElementById('fLengua').value,
                idiomas: idsFam
            })
            .setDireccion(document.getElementById('pais').value, document.getElementById('ciudad').value, document.getElementById('poblacion').value, document.getElementById('direccion').value, cp.value)
            .setAcademicos(document.getElementById('colegio').value, document.getElementById('nivelAlcanzado').value, idsAcad, document.getElementById('nivelSolicitado').value)
            .setMedicos(Array.from(document.querySelectorAll('.check-med-ids:checked')).map(c => c.value), document.getElementById('medicacion').value)
            .build(); // Entrega el objeto Alumno final.

        // Muestra el resumen usando el método del prototipo dentro del modal de Bootstrap.
        document.getElementById('modalBody').innerHTML = alumnoObj.obtenerHTMLResumen();
        new bootstrap.Modal(document.getElementById('resumenModal')).show();
    }
    this.classList.add('was-validated'); // Muestra los estilos de validación (verde/rojo) de Bootstrap.
});

cargarDatos(); // Ejecución inicial de la carga de datos.