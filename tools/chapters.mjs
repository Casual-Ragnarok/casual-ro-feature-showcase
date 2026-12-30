// One fixed list for the generated pages and public asset allowlist.
export const numbers = ['0000','0001','0002','0003','0005','0006','0007','0008','0009','0010','0011','0012','0013','0014','0015','0215'];
export const chapters = numbers.filter(id => id !== '0011');
export const chapterPages = chapters.map(id => 'dlc/' + id + '/index.html');
export const artwork = chapters.flatMap(id => ['assets/cover-' + id + '.webp','assets/thumb-' + id + '.webp']);
