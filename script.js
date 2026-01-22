/**
 * 4. USO DE PROTOTYPE: CLASE ALUMNO Y MÉTODOS
 */
function Alumno() {
    this.datosPersonales = {};
    this.familiares = [];
    this.direccion = {};
    this.academicos = {};
    this.medicos = {};
}

// Método Prototipado para generar el resumen (Requisito 5 funcional)
Alumno.prototype.obtenerHTMLResumen = function() {
    const f = this.familiares[0];
    return `
        <div class="p-2">
            <h5 class="text-primary border-bottom">Datos del Alumno</h5>
            <p><strong>Nombre completo:</strong> ${this.datosPersonales.nombre} ${this.datosPersonales.apellidos}<br>
               <strong>NIF:</strong> ${this.datosPersonales.nif} | <strong>Lengua:</strong> ${this.datosPersonales.lengua}</p>
            
            <h5 class="text-secondary border-bottom mt-3">Familiar Principal</h5>
            <p><strong>Familiar:</strong> ${f.nombre} ${f.apellidos}<br>
               <strong>Profesión:</strong> ${f.profesion} | <strong>Ciudad Nac:</strong> ${f.ciudadNac}</p>
            
            <h5 class="text-success border-bottom mt-3">Dirección de Contacto</h5>
            <p>${this.direccion.calle}<br>${this.direccion.poblacion}, ${this.direccion.ciudad} (${this.direccion.pais}) - CP: ${this.direccion.cp}</p>
            
            <h5 class="text-info border-bottom mt-3">Datos Académicos</h5>
            <p><strong>Colegio:</strong> ${this.academicos.colegio}<br>
               <strong>Nivel solicitado:</strong> ${this.academicos.nivelSoli}</p>
        </div>
    `;
};

/**
 * 3. CONSTRUCCIÓN DEL OBJETO CON PATRÓN BUILDER (Prototipado)
 */
function AlumnoBuilder() {
    this.alumno = new Alumno();
}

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

AlumnoBuilder.prototype.build = function() {
    return this.alumno;
};

/**
 * 1. CARGA DE DATOS DESDE JSON Y LÓGICA FUNCIONAL
 */
let db = {};

// Validación Algorítmica del NIF (Requisito 2)
function validarFormatoNIF(nif) {
    const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
    if (!/^\d{8}[A-Z]$/i.test(nif)) return false;
    const num = parseInt(nif.substring(0, 8), 10);
    return nif.charAt(8).toUpperCase() === letras.charAt(num % 23);
}

async function inicializarFormulario() {
    try {
        const respuesta = await fetch('data.json');
        db = await respuesta.json();
        poblarSelects();
        configurarEventosCascada();
    } catch (e) { console.error("Error cargando JSON: ", e); }
}

function poblarSelects() {
    const helperLlenar = (id, lista) => {
        const select = document.getElementById(id);
        select.innerHTML = '<option value="">Seleccione...</option>';
        lista.forEach(item => {
            const opt = document.createElement('option');
            opt.value = opt.textContent = item;
            select.appendChild(opt);
        });
    };

    // Poblar según Requisito Funcional 1
    helperLlenar('lenguaMaterna', db.idiomas);
    helperLlenar('idiomasConocidos', db.idiomas);
    helperLlenar('fProfesion', db.profesiones);
    helperLlenar('fLengua', db.idiomas);
    helperLlenar('fIdiomas', db.idiomas);
    helperLlenar('nivelAlcanzado', db.nivelesEstudio);
    helperLlenar('nivelSolicitado', db.nivelesEstudio);
    helperLlenar('idiomasEstudiados', db.idiomas);
    helperLlenar('alergias', db.alergias);

    // Ciudad de nacimiento (Requisito Anexo 2: desde JSON)
    const todasCiudades = db.ubicaciones.flatMap(p => p.ciudades.map(c => c.nombre));
    helperLlenar('fCiudadNac', todasCiudades);

    // Países iniciales
    helperLlenar('pais', db.ubicaciones.map(u => u.pais));
}

function configurarEventosCascada() {
    const paisSel = document.getElementById('pais');
    const ciudadSel = document.getElementById('ciudad');
    const poblacionSel = document.getElementById('poblacion');

    paisSel.addEventListener('change', function() {
        const pData = db.ubicaciones.find(u => u.pais === this.value);
        ciudadSel.innerHTML = '<option value="">Seleccione...</option>';
        poblacionSel.innerHTML = '<option value="">Seleccione ciudad...</option>';
        poblacionSel.disabled = true;
        
        if (pData) {
            pData.ciudades.forEach(c => {
                const o = document.createElement('option');
                o.value = o.textContent = c.nombre;
                ciudadSel.appendChild(o);
            });
            ciudadSel.disabled = false;
        }
    });

    ciudadSel.addEventListener('change', function() {
        const pData = db.ubicaciones.find(u => u.pais === paisSel.value);
        const cData = pData.ciudades.find(c => c.nombre === this.value);
        poblacionSel.innerHTML = '<option value="">Seleccione...</option>';
        
        if (cData) {
            cData.poblaciones.forEach(p => {
                const o = document.createElement('option');
                o.value = o.textContent = p;
                poblacionSel.appendChild(o);
            });
            poblacionSel.disabled = false;
        }
    });
}

/**
 * 2. VALIDACIÓN Y PROCESAMIENTO
 */
document.getElementById('formAlumno').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nifA = document.getElementById('nif');
    const nifF = document.getElementById('fNif');
    const cp = document.getElementById('cp');
    let esValido = true;

    // Validación de NIF (Requisito 2)
    if (!validarFormatoNIF(nifA.value)) { nifA.setCustomValidity("Letra de NIF incorrecta"); esValido = false; } 
    else nifA.setCustomValidity("");

    if (!validarFormatoNIF(nifF.value)) { nifF.setCustomValidity("Letra de NIF incorrecta"); esValido = false; } 
    else nifF.setCustomValidity("");

    // Validación de CP Numérico (Requisito 2)
    if (!/^\d{5}$/.test(cp.value)) { cp.setCustomValidity("Debe ser numérico de 5 dígitos"); esValido = false; } 
    else cp.setCustomValidity("");

    if (this.checkValidity() && esValido) {
        const getMulti = (id) => Array.from(document.getElementById(id).selectedOptions).map(o => o.value);
        
        // CONSTRUCCIÓN DEL OBJETO (Requisito 3)
        const builder = new AlumnoBuilder();
        const alumnoFinal = builder
            .setDatosPersonales(
                document.getElementById('nombre').value,
                document.getElementById('apellidos').value,
                nifA.value,
                document.getElementById('lenguaMaterna').value,
                getMulti('idiomasConocidos')
            )
            .setFamiliar({
                nombre: document.getElementById('fNombre').value,
                apellidos: document.getElementById('fApellidos').value,
                nif: nifF.value,
                profesion: document.getElementById('fProfesion').value,
                ciudadNac: document.getElementById('fCiudadNac').value,
                lengua: document.getElementById('fLengua').value,
                idiomas: getMulti('fIdiomas')
            })
            .setDireccion(
                document.getElementById('pais').value,
                document.getElementById('ciudad').value,
                document.getElementById('poblacion').value,
                document.getElementById('direccion').value,
                cp.value
            )
            .setAcademicos(
                document.getElementById('colegio').value,
                document.getElementById('nivelAlcanzado').value,
                getMulti('idiomasEstudiados'),
                document.getElementById('nivelSolicitado').value
            )
            .setMedicos(getMulti('alergias'), document.getElementById('medicacion').value)
            .build();

        // 5. INTERACCIÓN (MODAL RESUMEN)
        document.getElementById('modalBody').innerHTML = alumnoFinal.obtenerHTMLResumen();
        new bootstrap.Modal(document.getElementById('resumenModal')).show();
    }
    
    this.classList.add('was-validated');
    this.reportValidity();
});

// Arrancar proceso
inicializarFormulario();