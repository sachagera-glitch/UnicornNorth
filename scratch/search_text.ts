import fs from 'fs';
import path from 'path';

function walkDir(dir: string, callback: (filePath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

const searchTerms = ['102', '104', '105', '2166', '2,166', '2.16B', '2.17B', '14.11', '70%'];

walkDir('src', (filePath) => {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts') || filePath.endsWith('.css')) {
    const content = fs.readFileSync(filePath, 'utf8');
    searchTerms.forEach(term => {
      if (content.includes(term)) {
        console.log(`Found "${term}" in ${filePath}`);
        // Log the lines containing the term
        const lines = content.split('\n');
        lines.forEach((line, idx) => {
          if (line.includes(term)) {
            console.log(`  Line ${idx + 1}: ${line.trim()}`);
          }
        });
      }
    });
  }
});
