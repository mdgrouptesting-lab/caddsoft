import qrcode from 'qrcode-generator';
import type { CertificateTemplate, StudentCertificate } from '@/lib/types';

/** Positions below are in the pixels of the original Photoshop files. */
const DESIGN_WIDTH = 3416;
const DESIGN_HEIGHT = 2400;
/** The saved pictures are this wide, so nothing is enlarged. */
export const CERTIFICATE_WIDTH = 2400;
export const CERTIFICATE_HEIGHT = Math.round((CERTIFICATE_WIDTH * DESIGN_HEIGHT) / DESIGN_WIDTH);

const FONT = 'Arial, Helvetica, sans-serif';
const INK = '#0b0a0a';

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load a certificate picture'));
    image.src = src;
  });
}

/** Printed as on the original certificates: 19/07/2026. */
function printedDate(ms: number) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata' }).format(new Date(ms));
}

/** Draws one student's certificate. The preview and the PDF both use this. */
export async function drawCertificate(
  canvas: HTMLCanvasElement,
  certificate: StudentCertificate,
  design: { template: CertificateTemplate; image: string },
  isCurrent: () => boolean = () => true,
) {
  const [background, photo] = await Promise.all([
    loadImage(design.image),
    certificate.photo ? loadImage(certificate.photo) : null,
  ]);
  if (!isCurrent()) return;

  canvas.width = CERTIFICATE_WIDTH;
  canvas.height = CERTIFICATE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  ctx.drawImage(background, 0, 0, CERTIFICATE_WIDTH, CERTIFICATE_HEIGHT);
  ctx.scale(CERTIFICATE_WIDTH / DESIGN_WIDTH, CERTIFICATE_WIDTH / DESIGN_WIDTH);
  ctx.fillStyle = INK;

  /** Long text is made smaller until it fits its line. */
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    maxWidth: number,
    { align = 'left', weight = '' }: { align?: CanvasTextAlign; weight?: string } = {},
  ) => {
    ctx.textAlign = align;
    ctx.font = `${weight} ${size}px ${FONT}`;
    const width = ctx.measureText(value).width;
    if (width > maxWidth) ctx.font = `${weight} ${(size * maxWidth) / width}px ${FONT}`;
    ctx.fillText(value, x, y);
  };

  const regNo = certificate.registrationNo || certificate.id;
  text(certificate.courseName, 1750, 776, 66, 1310);
  text(certificate.studentName, 1750, 936, 66, 1310);
  text(certificate.centre || design.template.centre, 1750, 1098, 50, 1310);
  text(certificate.during || '', 1750, 1258, 58, 385);
  text(regNo, 2790, 1258, 58, 480, { align: 'center' });
  text(printedDate(certificate.issuedOn), 2653, 1738, 56, 330, { align: 'center' });

  // Side panel: stream and software, each with its small box.
  [design.template.stream, certificate.software || certificate.courseName].forEach((line, i) => {
    const y = 1368 + i * 112;
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.strokeRect(340, y - 38, 30, 34);
    ctx.fillRect(343, y - 5, 33, 6);
    ctx.fillRect(370, y - 34, 6, 35);
    text(line, 397, y, 62, 680, { weight: 'bold' });
  });

  if (photo) {
    // Fill the frame without stretching the face.
    const [x, y, w, h] = [2979, 181, 266, 330];
    const scale = Math.max(w / photo.width, h / photo.height);
    const [sw, sh] = [w / scale, h / scale];
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, x, y, w, h);
  }

  // Scanning the code opens this certificate on the verification page.
  const qr = qrcode(0, 'M');
  qr.addData(`${window.location.origin}/verification?reg=${encodeURIComponent(certificate.id)}`);
  qr.make();
  const count = qr.getModuleCount();
  const cell = Math.floor(236 / count);
  const [qx, qy] = [605 - (cell * count) / 2, 1789 - (cell * count) / 2];
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qx - cell * 3, qy - cell * 3, cell * (count + 6), cell * (count + 6));
  ctx.fillStyle = '#000000';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) ctx.fillRect(qx + col * cell, qy + row * cell, cell, cell);
    }
  }

  if (certificate.demo) {
    // These carry the real seal and signatures, so a sample must be unmistakable.
    ctx.save();
    ctx.translate(2200, 1330);
    ctx.rotate(-0.42);
    ctx.fillStyle = 'rgba(211, 20, 28, 0.2)';
    ctx.textBaseline = 'middle';
    text('SAMPLE', 0, 0, 480, 2100, { align: 'center', weight: 'bold' });
    ctx.restore();
  }
}
