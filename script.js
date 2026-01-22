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

Alumno.prototype.obtenerHTMLResumen = function() {
    const f = this.familiares[0];
    return `
        <div class="p-2">
            <h5 class="text-primary border-bottom">1. Alumno</h5>
            <p><strong>Nombre:</strong> ${this.datosPersonales.nombre} ${this.datosPersonales.apellidos} (${this.datosPersonales.nif})<br>
               <strong>Idiomas:</strong> ${this.datosPersonales.idiomas.join(', ') || 'Ninguno'}</p>
            
            <h5 class="text-secondary border-bottom mt-3">2. Familiar</h5>
            <p><strong>Nombre:</strong> ${f.nombre} ${f.apellidos}<br>
               <strong>Profesión:</strong> ${f.profesion} | <strong>Ciudad Nac:</strong> ${f.ciudadNac}</p>
            
            <h5 class="text-success border-bottom mt-3">3. Dirección</h5>
            <p>${this.direccion.calle}, ${this.direccion.poblacion} (${this.direccion.pais})</p>
            
            <h5 class="text-info border-bottom mt-3">4. Académico</h5>
            <p><strong>Colegio:</strong> ${this.academicos.colegio}<br>
               <strong>Idiomas estudiados:</strong> ${this.academicos.idiomas.join(', ')}</p>
        </div>
    `;
};

/**
 * 3. PATRÓN BUILDER CON PROTOTYPE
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
 * 1. CARGA JSON Y GENERACIÓN DINÁMICA
 */
let db = {};

// Función para crear Checkboxes dinámicos
function crearCheckboxes(containerId, lista, nombreGrupo) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = ''; 
    
    lista.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'form-check form-check-inline';
        div.innerHTML = `
            <input class="form-check-input check-${nombreGrupo}" type="checkbox" value="${item}" id="${nombreGrupo}-${index}">
            <label class="form-check-label" for="${nombreGrupo}-${index}">${item}</label>
        `;
        container.appendChild(div);
    });
}

function validarNIF(nif) {
    const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
    if (!/^\d{8}[A-Z]$/i.test(nif)) return false;
    const num = parseInt(nif.substring(0, 8), 10);
    return nif.charAt(8).toUpperCase() === letras.charAt(num % 23);
}

async function cargarDatos() {
    try {
        const res = await fetch('data.json');
        db = await res.json();
        
        const llenarSelect = (id, lista) => {
            const sel = document.getElementById(id);
            sel.innerHTML = '<option value="">Seleccione...</option>';
            lista.forEach(i => {
                const o = document.createElement('option');
                o.value = o.textContent = i;
                sel.appendChild(o);
            });
        };

        // Llenar selects simples
        llenarSelect('lenguaMaterna', db.idiomas);
        llenarSelect('fProfesion', db.profesiones);
        llenarSelect('fLengua', db.idiomas);
        llenarSelect('nivelAlcanzado', db.nivelesEstudio);
        llenarSelect('nivelSolicitado', db.nivelesEstudio);
        llenarSelect('pais', db.ubicaciones.map(u => u.pais));

        // Ciudad de nacimiento familiar
        const todasCiudades = db.ubicaciones.flatMap(p => p.ciudades.map(c => c.nombre));
        llenarSelect('fCiudadNac', todasCiudades);

        // GENERAR CHECKBOXES (Mejora de UX)
        crearCheckboxes('container-idiomasConocidos', db.idiomas, 'alumno-ids');
        crearCheckboxes('container-fIdiomas', db.idiomas, 'familiar-ids');
        crearCheckboxes('container-idiomasEstudiados', db.idiomas, 'acad-ids');
        crearCheckboxes('container-alergias', db.alergias, 'med-ids');

        configurarUbicaciones();
    } catch (err) { console.error("Error cargando JSON", err); }
}

function configurarUbicaciones() {
    const pSel = document.getElementById('pais');
    const cSel = document.getElementById('ciudad');
    const bSel = document.getElementById('poblacion');

    pSel.addEventListener('change', () => {
        const p = db.ubicaciones.find(x => x.pais === pSel.value);
        cSel.innerHTML = '<option value="">Seleccione...</option>';
        bSel.disabled = true;
        if (p) {
            p.ciudades.forEach(c => {
                const o = document.createElement('option');
                o.value = o.textContent = c.nombre;
                cSel.appendChild(o);
            });
            cSel.disabled = false;
        }
    });

    cSel.addEventListener('change', () => {
        const p = db.ubicaciones.find(x => x.pais === pSel.value);
        const c = p.ciudades.find(x => x.nombre === cSel.value);
        bSel.innerHTML = '<option value="">Seleccione...</option>';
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

/**
 * 2. VALIDACIÓN Y ENVÍO
 */
document.getElementById('formAlumno').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nifA = document.getElementById('nif');
    const nifF = document.getElementById('fNif');
    const cp = document.getElementById('cp');
    let ok = true;

    // Validar NIFs
    if (!validarNIF(nifA.value)) { nifA.setCustomValidity("Error"); ok = false; } else nifA.setCustomValidity("");
    if (!validarNIF(nifF.value)) { nifF.setCustomValidity("Error"); ok = false; } else nifF.setCustomValidity("");
    if (!/^\d{5}$/.test(cp.value)) { cp.setCustomValidity("Error"); ok = false; } else cp.setCustomValidity("");

    // Validar que al menos un idioma/alergia obligatorio esté marcado
    const idsAlumno = Array.from(document.querySelectorAll('.check-alumno-ids:checked')).map(c => c.value);
    const idsFam = Array.from(document.querySelectorAll('.check-familiar-ids:checked')).map(c => c.value);
    const idsAcad = Array.from(document.querySelectorAll('.check-acad-ids:checked')).map(c => c.value);

    if (idsAlumno.length === 0 || idsFam.length === 0 || idsAcad.length === 0) {
        alert("Por favor, selecciona al menos un idioma en las secciones obligatorias.");
        ok = false;
    }

    if (this.checkValidity() && ok) {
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
            .build();

        document.getElementById('modalBody').innerHTML = alumnoObj.obtenerHTMLResumen();
        new bootstrap.Modal(document.getElementById('resumenModal')).show();
    }
    this.classList.add('was-validated');
});

cargarDatos();