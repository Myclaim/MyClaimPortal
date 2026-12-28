import api from '../../services/api';

// Shrinks big photos in the browser, then stores them. Returns the saved path.
export async function uploadPicture(file, maxSide = 1600) {
  if (!/^image\//.test(file.type)) throw new Error('Please choose an image file.');
  let blob = file;
  if (file.type !== 'image/gif') {
    let bmp;
    try { bmp = await createImageBitmap(file); } catch { throw new Error('This image type is not supported. Please use a JPG or PNG.'); }
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise((ok) => { c.toBlob(ok, 'image/jpeg', 0.86); });
  }
  if (blob.size > 4 * 1024 * 1024) throw new Error('This image is too big. Please use one under 4 MB.');
  const r = await api.post('/site-content/admin/media/image', blob, { headers: { 'Content-Type': blob.type }, timeout: 60000 });
  return r.data.image;
}
