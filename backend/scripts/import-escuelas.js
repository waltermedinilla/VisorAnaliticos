const fs = require('fs');
const path = require('path');

// Leer el archivo de texto con los datos del PDF
const dataPath = path.join(__dirname, '..', 'data', 'escuelas-import.txt');
const escuelasPath = path.join(__dirname, '..', 'data', 'escuelas.json');

const rawData = fs.readFileSync(dataPath, 'utf8');
const lines = rawData.split('\n').filter(line => line.trim() && !line.includes('Nº Nombre Teléfono'));

console.log(`Procesando ${lines.length} escuelas...`);

// Leer el JSON actual de escuelas
let escuelasActuales = [];
try {
  escuelasActuales = JSON.parse(fs.readFileSync(escuelasPath, 'utf8'));
} catch (error) {
  console.log('No se encontró archivo de escuelas existente, creando uno nuevo');
}

const escuelasNuevas = [];
let contador = escuelasActuales.length + 1;

lines.forEach((line, index) => {
  try {
    // Parsear la línea usando regex para identificar cada campo
    // Formato: Nº Nombre Teléfono Email Turnos Localidad Carreras Domicilio Supervisión

    // Extraer número (primeros 4 dígitos)
    const numeroMatch = line.match(/^(\d{4})\s+/);
    if (!numeroMatch) {
      console.log(`Línea ${index + 2}: No se encontró número de escuela`);
      return;
    }
    const numero = numeroMatch[1];
    let resto = line.substring(numeroMatch[0].length);

    // Extraer teléfono (formato con guiones y números)
    const telefonoMatch = resto.match(/(\d{4,5}-\d{6,7})/);
    if (!telefonoMatch) {
      console.log(`Línea ${index + 2}: No se encontró teléfono`);
      return;
    }
    const telefono = telefonoMatch[1];
    const nombre = resto.substring(0, telefonoMatch.index).trim();
    resto = resto.substring(telefonoMatch.index + telefonoMatch[0].length).trim();

    // Extraer email
    const emailMatch = resto.match(/([^\s]+@[^\s]+)/i);
    if (!emailMatch) {
      console.log(`Línea ${index + 2}: No se encontró email`);
      return;
    }
    const email = emailMatch[1];
    resto = resto.substring(emailMatch.index + emailMatch[0].length).trim();

    // Extraer turnos (Mañana, Tarde, o ambos)
    let turnos = '';
    if (resto.startsWith('Mañana, Tarde')) {
      turnos = 'Mañana, Tarde';
      resto = resto.substring(13).trim();
    } else if (resto.startsWith('Mañana')) {
      turnos = 'Mañana';
      resto = resto.substring(6).trim();
    } else if (resto.startsWith('Tarde')) {
      turnos = 'Tarde';
      resto = resto.substring(5).trim();
    }

    // Extraer localidad (formato: TEXTO - TEXTO hasta antes de las carreras)
    // Las carreras suelen empezar con palabras específicas o estar en mayúsculas después de la localidad
    // Buscar el patrón de localidad más robusto
    const localidadMatch = resto.match(/^([A-ZÁÉÍÓÚ\s\.]+ - [A-ZÁÉÍÓÚ\s\.]+?)(?=\s+(?:Ciclo|PRODUCCIÓN|SECTOR|AUTOMOTRIZ|CONSTRUCCIONES|FARMACIA|QUIMICO|INDUSTRIAS|ELECTRICIDAD|[A-ZÁÉÍÓÚ]{4,}(?:\s+[A-ZÁÉÍÓÚ]{4,})?(?:\s|,)))/);
    if (!localidadMatch) {
      console.log(`Línea ${index + 2}: No se encontró localidad`);
      return;
    }
    const localidad = localidadMatch[1].trim();
    resto = resto.substring(localidadMatch[0].length).trim();

    // Extraer supervisión (al final, formato: XX - Texto)
    const supervisionMatch = resto.match(/(\d{2} - [^]+)$/);
    if (!supervisionMatch) {
      console.log(`Línea ${index + 2}: No se encontró supervisión`);
      return;
    }
    const supervision = supervisionMatch[1].trim();
    resto = resto.substring(0, supervisionMatch.index).trim();

    // Separar carreras y domicilio
    // Estrategia: buscar patrones típicos de domicilio (calles con números, B°:)
    // El domicilio generalmente viene después de las carreras y antes de la supervisión

    let carreras = '';
    let domicilio = '';

    // Buscar patrones de domicilio: Nombre de calle seguido de número
    // Ej: "Federico Moreno 1469", "CORONEL PLAZA 303", "BELGRANO 650", etc.
    const domicilioPattern = /\b([A-ZÁÉÍÓÚ][A-ZÁÉÍÓÚ\s\.]+\s+(?:S\/N°?|s\/n|\d+[A-Z]?(?:\s+B°:[^]*)?))$/i;
    const domicilioMatch = resto.match(domicilioPattern);

    if (domicilioMatch) {
      domicilio = domicilioMatch[1].trim();
      carreras = resto.substring(0, domicilioMatch.index).trim();
    } else {
      // Si no encontramos un patrón claro, buscar desde el final
      // Generalmente el domicilio está después de la última carrera
      const words = resto.split(/\s+/);

      // Buscar desde el final: si hay un número solo, probablemente sea parte del domicilio
      let foundDomicilioStart = -1;
      for (let i = words.length - 1; i >= 0; i--) {
        if (/^\d+$/.test(words[i]) && i > 0) {
          // Verificar si la palabra anterior parece un nombre de calle
          if (/^[A-ZÁÉÍÓÚ]+$/.test(words[i-1]) || words[i].startsWith('B°:')) {
            foundDomicilioStart = i - 1;
            break;
          }
        }
      }

      if (foundDomicilioStart > 0) {
        carreras = words.slice(0, foundDomicilioStart).join(' ');
        domicilio = words.slice(foundDomicilioStart).join(' ');
      } else {
        // Como última opción, todo es carreras
        carreras = resto;
        domicilio = '';
      }
    }

    // Limpiar carreras y domicilio
    carreras = carreras.replace(/,\s*$/, '').trim();
    domicilio = domicilio.trim();

    // Crear objeto de escuela
    const escuela = {
      id: `esc_${String(contador).padStart(3, '0')}`,
      numero: numero,
      nombre: nombre,
      telefono: telefono,
      email: email,
      turnos: turnos,
      localidad: localidad,
      carreras: carreras,
      domicilio: domicilio,
      supervision: supervision,
      logo: '',
      activa: true,
      configuracion: {
        textoPersonalizadoBanner: '',
        estadosPersonalizados: 'pendiente, listo, entregado',
        aniosDisponibles: '2020, 2021, 2022, 2023, 2024, 2025',
        columnasVisibles: {
          dni: true,
          apellido: true,
          nombre: true,
          celular1: true,
          celular2: true,
          email: true,
          anioPedido: true,
          nroAnalitico: true,
          estado: true,
          observaciones: true
        }
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    escuelasNuevas.push(escuela);
    console.log(`✓ Escuela ${contador}: ${nombre} (${numero})`);
    contador++;

  } catch (error) {
    console.error(`Error en línea ${index + 2}:`, error.message);
    console.error(`Contenido: ${line}`);
  }
});

console.log(`\n${escuelasNuevas.length} escuelas procesadas exitosamente`);

// Combinar escuelas actuales con las nuevas
const todasLasEscuelas = [...escuelasActuales, ...escuelasNuevas];

// Guardar el archivo JSON
fs.writeFileSync(escuelasPath, JSON.stringify(todasLasEscuelas, null, 2), 'utf8');
console.log(`\n✅ Archivo actualizado: ${escuelasPath}`);
console.log(`Total de escuelas en la base de datos: ${todasLasEscuelas.length}`);
