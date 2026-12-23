package com.libratrack.service;

import com.itextpdf.io.font.constants.StandardFonts;
import com.itextpdf.kernel.colors.*;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.*;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.UnitValue;
import com.libratrack.entity.Transaction;
import com.libratrack.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final TransactionRepository txnRepo;

    public byte[] generateFineReport(LocalDate from, LocalDate to) throws IOException {
        List<Transaction> overdue = txnRepo.findOverdueBetween(from, to);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try (PdfDocument pdf = new PdfDocument(new PdfWriter(out));
             Document doc = new Document(pdf, PageSize.A4)) {

            var titleFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);
            var bodyFont  = PdfFontFactory.createFont(StandardFonts.HELVETICA);

            doc.add(new Paragraph("LibraTrack — Fine Report")
                .setFont(titleFont).setFontSize(20)
                .setFontColor(new DeviceRgb(30, 27, 46)));
            doc.add(new Paragraph("Period: %s to %s | Generated: %s".formatted(from, to, LocalDate.now()))
                .setFont(bodyFont).setFontSize(10).setFontColor(ColorConstants.GRAY));
            doc.add(new Paragraph(" "));

            Table table = new Table(UnitValue.createPercentArray(new float[]{3,3,2,2,2}))
                .useAllAvailableWidth();

            DeviceRgb headerBg = new DeviceRgb(45, 40, 69);
            Stream.of("Member","Book Title","Issue Date","Due Date","Fine (₹)")
                .forEach(h -> table.addHeaderCell(
                    new Cell().add(new Paragraph(h).setFont(titleFont).setFontSize(9)
                        .setFontColor(ColorConstants.WHITE))
                        .setBackgroundColor(headerBg)));

            BigDecimal total = BigDecimal.ZERO;
            boolean alt = false;
            for (Transaction t : overdue) {
                DeviceRgb rowBg = alt ? new DeviceRgb(248, 245, 240) : (DeviceRgb) ColorConstants.WHITE;
                alt = !alt;
                for (String cell : new String[]{
                    t.getUser().getName(), t.getBook().getTitle(),
                    t.getIssueDate().toString(), t.getDueDate().toString(),
                    "₹" + t.getFineAmount()
                }) {
                    table.addCell(new Cell().add(new Paragraph(cell).setFont(bodyFont).setFontSize(9))
                        .setBackgroundColor(rowBg));
                }
                total = total.add(t.getFineAmount());
            }

            doc.add(table);
            doc.add(new Paragraph(" "));
            doc.add(new Paragraph("Total Outstanding Fines: ₹" + total)
                .setFont(titleFont).setFontSize(13)
                .setFontColor(new DeviceRgb(200, 56, 74)));
            doc.add(new Paragraph("Total Records: " + overdue.size())
                .setFont(bodyFont).setFontSize(10).setFontColor(ColorConstants.GRAY));
        }

        return out.toByteArray();
    }
}
