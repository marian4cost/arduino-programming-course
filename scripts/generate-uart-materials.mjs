import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Carrega o módulo mesmo nas versões do Node 20 sem detecção de ESM em arquivos .js.
const moduleSource = await readFile(new URL('../app/uart-sources.js', import.meta.url));
const { uartFiles } = await import(`data:text/javascript;base64,${moduleSource.toString('base64')}`);
const materialsDir = fileURLToPath(new URL('../public/materiais/', import.meta.url));
const filesDir = join(materialsDir, 'uart');

for (const [path, source] of Object.entries(uartFiles)) {
  const pathParts = path.split('/');
  const filename = pathParts.pop();
  const directory = join(filesDir, ...pathParts);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, filename), source);
}

await writeFile(join(materialsDir, 'uart-piloto.zip'), createZip(Object.entries(uartFiles)));

function createZip(files) {
  const localParts = [];
  const directoryParts = [];
  const utf8Flag = 1 << 11;
  const dosDate = (1 << 5) | 1; // 1º de janeiro de 1980 para builds reproduzíveis.
  const zipVersion = 20;
  let localSize = 0;
  let directorySize = 0;

  for (const [path, source] of files) {
    const name = Buffer.from(path, 'utf8');
    const data = Buffer.from(source, 'utf8');
    const checksum = crc32(data);

    // Cabeçalho local seguido do nome e dos bytes do arquivo, sem compressão.
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(zipVersion, 4);
    local.writeUInt16LE(utf8Flag, 6);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    localParts.push(local, name, data);

    // O diretório central indexa cada cabeçalho local para o extrator.
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(zipVersion, 4);
    entry.writeUInt16LE(zipVersion, 6);
    entry.writeUInt16LE(utf8Flag, 8);
    entry.writeUInt16LE(dosDate, 14);
    entry.writeUInt32LE(checksum, 16);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(localSize, 42);
    directoryParts.push(entry, name);

    localSize += local.length + name.length + data.length;
    directorySize += entry.length + name.length;
  }

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directorySize, 12);
  end.writeUInt32LE(localSize, 16);
  return Buffer.concat([...localParts, ...directoryParts, end]);
}

function crc32(data) {
  let checksum = 0xffffffff;
  for (const byte of data) {
    checksum ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      const polynomial = (checksum & 1) ? 0xedb88320 : 0;
      checksum = (checksum >>> 1) ^ polynomial;
    }
  }
  return (checksum ^ 0xffffffff) >>> 0;
}
