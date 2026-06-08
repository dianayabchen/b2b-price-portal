import fontFile from '../fonts/NotoSans-VariableFont_wdth,wght.ttf';
import * as XLSX from 'xlsx';
import type { ProductWithPrice } from '../types';

export function exportToExcel(products: ProductWithPrice[], groupName: string) {
  const rows = products.map((p) => ({
    'Артикул': p.sku,
    'Наименование': p.name,
    'Категория': p.category || '—',
    'Единица': p.unit,
    'Базовая цена (€)': p.base_price,
    [`Цена (€) [${groupName}, -${p.discount_percent}%]`]: p.client_price.toFixed(2),
    'В наличии': p.in_stock ? 'Да' : 'Нет',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Прайс-лист');

  // Column widths
  ws['!cols'] = [
    { wch: 14 }, { wch: 36 }, { wch: 18 }, { wch: 10 },
    { wch: 18 }, { wch: 26 }, { wch: 12 },
  ];

  XLSX.writeFile(wb, `price-list-${groupName}-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export async function exportToPdf(products: ProductWithPrice[], groupName: string, companyName?: string) {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  //
  const fontBuffer = await fetch(fontFile).then(r => r.arrayBuffer());

const binaryString = Array.from(new Uint8Array(fontBuffer))
  .map(byte => String.fromCharCode(byte))
  .join('');

doc.addFileToVFS('NotoSans.ttf', btoa(binaryString));
doc.addFont('NotoSans.ttf', 'NotoSans', 'normal');
doc.setFont('NotoSans');
//
  // Header
  doc.setFontSize(18);
  doc.setTextColor(30, 30, 24);
  doc.text('Прайс-лист', 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 80);
  doc.text(`Ценовая группа: ${groupName} (скидка ${products[0]?.discount_percent ?? 0}%)`, 14, 28);
  if (companyName) doc.text(`Компания: ${companyName}`, 14, 34);
  doc.text(`Дата: ${new Date().toLocaleDateString('ru-RU')}`, 14, companyName ? 40 : 34);

  autoTable(doc, {
    startY: companyName ? 46 : 40,
    head: [['Артикул', 'Наименование', 'Категория', 'Ед.', 'Базовая цена', 'Ваша цена', 'Скидка', 'В наличии']],
    body: products.map((p) => [
      p.sku,
      p.name,
      p.category || '—',
      p.unit,
      `${p.base_price.toFixed(2)} €`,
      `${p.client_price.toFixed(2)} €`,
      `${p.discount_percent}%`,
      p.in_stock ? 'Да' : 'Нет',
    ]),
    headStyles: { font: 'NotoSans', fillColor: [30, 30, 24], textColor: [251, 191, 36], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 245, 240] },
    //styles: { fontSize: 9, cellPadding: 3 },
     styles: {
  font: 'NotoSans',
  fontSize: 9,
  cellPadding: 3,
},

columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 70 },
      4: { halign: 'right' },
      5: { halign: 'right', fontStyle: 'bold' },
      6: { halign: 'center' },
      7: { halign: 'center' },
    },
  });

  doc.save(`price-list-${groupName}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function importFromExcel(file: File): Promise<Partial<{sku:string;name:string;description:string;category:string;base_price:number;unit:string;in_stock:boolean}>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string,unknown>>(ws);
        const products = rows.map((row) => ({
          sku: String(row['Артикул'] || row['SKU'] || row['sku'] || '').trim(),
          name: String(row['Наименование'] || row['Name'] || row['name'] || '').trim(),
          description: String(row['Описание'] || row['Description'] || '').trim(),
          category: String(row['Категория'] || row['Category'] || '').trim(),
          base_price: parseFloat(String(row['Базовая цена (€)'] || row['Price'] || row['base_price'] || 0)),
          unit: String(row['Единица'] || row['Unit'] || 'шт.').trim(),
          in_stock: String(row['В наличии'] || row['In Stock'] || 'Да').toLowerCase() !== 'нет',
        })).filter((p) => p.sku && p.name && !isNaN(p.base_price));
        resolve(products);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
