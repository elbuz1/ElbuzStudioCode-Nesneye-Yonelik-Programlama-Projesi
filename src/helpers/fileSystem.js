export async function openFolder() {
  try {
    const dirHandle = await window.showDirectoryPicker({
      mode: 'readwrite'
    });
    
    // Recursive function to read directory
    async function readDir(handle, path = '') {
      const entries = [];
      for await (const entry of handle.values()) {
        const entryPath = path ? `${path}/${entry.name}` : entry.name;
        if (entry.kind === 'file') {
          entries.push({
            name: entry.name,
            kind: 'file',
            path: entryPath,
            handle: entry
          });
        } else if (entry.kind === 'directory') {
          const children = await readDir(entry, entryPath);
          entries.push({
            name: entry.name,
            kind: 'directory',
            path: entryPath,
            handle: entry,
            children
          });
        }
      }
      // Sort: directories first, then files
      return entries.sort((a, b) => {
        if (a.kind === b.kind) return a.name.localeCompare(b.name);
        return a.kind === 'directory' ? -1 : 1;
      });
    }

    const files = await readDir(dirHandle);
    return { name: dirHandle.name, handle: dirHandle, files };
  } catch (err) {
    if (err.name !== 'AbortError') console.error(err);
    return null;
  }
}

export async function openFile() {
  try {
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: 'TurkDil & Metin Dosyaları',
          accept: {
            'text/plain': ['.td', '.txt'],
          },
        },
      ],
    });
    const file = await fileHandle.getFile();
    const content = await file.text();
    return { name: fileHandle.name, content, handle: fileHandle, path: fileHandle.name };
  } catch (err) {
    if (err.name !== 'AbortError') console.error(err);
    return null;
  }
}

export async function saveFile(handle, content) {
  try {
    const writable = await handle.createWritable();
    await writable.write(content);
    await writable.close();
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

export async function saveFileAs(content) {
  try {
    const handle = await window.showSaveFilePicker({
      types: [
        {
          description: 'TurkDil Dosyası',
          accept: { 'text/plain': ['.td'] },
        },
      ],
    });
    await saveFile(handle, content);
    return handle;
  } catch (err) {
    if (err.name !== 'AbortError') console.error(err);
    return null;
  }
}
