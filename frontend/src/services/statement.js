import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function generateStatementPDF(customer, transactions) {
  const doc = new jsPDF();
  const today = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const fromDate = thirtyDaysAgo.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const filteredTransactions = transactions.filter(t => {
    const txDate = new Date(t.transactionDate);
    return txDate >= thirtyDaysAgo;
  });

  let yPos = 20;

  doc.setFillColor(0, 51, 102);
  doc.rect(0, 0, 220, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('yEs BANK of India', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Banking & Financial Services & Loans', 105, 28, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text(`Statement Period: ${fromDate} to ${today}`, 105, 35, { align: 'center' });

  yPos = 50;
  doc.setTextColor(0, 0, 0);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Account Holder Details', 14, yPos);
  yPos += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${customer.name}`, 14, yPos);
  yPos += 6;
  doc.text(`Account Number: ${customer.accountNumber}`, 14, yPos);
  yPos += 6;
  doc.text(`Account Type: ${customer.accountType}`, 14, yPos);
  yPos += 6;
  doc.text(`Status: ${customer.status}`, 14, yPos);
  
  const balance = Number(customer.balance).toFixed(2);
  doc.setFont('helvetica', 'bold');
  doc.text(`Available Balance: Rs.${balance}`, 140, yPos - 12);
  
  yPos += 15;
  
  doc.setDrawColor(0, 51, 102);
  doc.setLineWidth(0.5);
  doc.line(14, yPos, 196, yPos);
  yPos += 10;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Transaction History (Last 30 Days)', 14, yPos);
  yPos += 5;

  const tableData = filteredTransactions.map(t => {
    const isCredit = t.type === 'DEPOSIT' || t.type === 'TRANSFER_RECEIVED' || t.type === 'OPENING_BALANCE';
    return [
      new Date(t.transactionDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      t.type.replace(/_/g, ' '),
      t.description || '-',
      isCredit ? `Rs.${Number(t.amount).toFixed(2)}` : '',
      !isCredit ? `Rs.${Number(t.amount).toFixed(2)}` : '',
      `Rs.${Number(t.balanceAfterTransaction).toFixed(2)}`
    ];
  });

  doc.autoTable({
    startY: yPos,
    head: [['Date', 'Type', 'Description', 'Credit (Rs.)', 'Debit (Rs.)', 'Balance (Rs.)']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [0, 51, 102],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8
    },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 30 },
      2: { cellWidth: 60 },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 25, halign: 'right' },
      5: { cellWidth: 30, halign: 'right' }
    },
    alternateRowStyles: {
      fillColor: [240, 245, 250]
    },
    didParseCell: function(data) {
      if (data.column.index === 3 && data.cell.raw) {
        data.cell.styles.textColor = [22, 163, 74];
      }
      if (data.column.index === 4 && data.cell.raw) {
        data.cell.styles.textColor = [229, 62, 62];
      }
    }
  });

  const finalY = doc.lastAutoTable.finalY + 15;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(128, 128, 128);
  doc.text(`Generated on: ${today}`, 14, finalY);
  doc.text('This is a computer generated statement and does not require signature.', 14, finalY + 6);

  const fileName = `bank_statement_${customer.accountNumber}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}