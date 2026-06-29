package com.docfusion.printing.service;

import com.docfusion.viewer.engine.PdfDocumentManager;
import com.docfusion.viewer.render.PdfRenderer;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.printing.PDFPageable;
import org.springframework.stereotype.Service;

import javax.print.PrintService;
import javax.print.PrintServiceLookup;
import javax.print.attribute.HashPrintRequestAttributeSet;
import javax.print.attribute.PrintRequestAttributeSet;
import javax.print.attribute.standard.*;
import java.awt.print.PrinterJob;
import java.io.ByteArrayOutputStream;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PrintingService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PrintingService.class);

    private final PdfDocumentManager documentManager;
    private final PdfRenderer pdfRenderer;

    public PrintingService(PdfDocumentManager documentManager, PdfRenderer pdfRenderer) {
        this.documentManager = documentManager;
        this.pdfRenderer = pdfRenderer;
    }

    public record PrintJobConfig(
            String documentPath,
            String printerName,
            int startPage,
            int endPage,
            int copies,
            String pageSize,
            String orientation,
            boolean collate,
            boolean printOddPages,
            boolean printEvenPages,
            double scale
    ) {}

    public List<String> getAvailablePrinters() {
        PrintService[] services = PrintServiceLookup.lookupPrintServices(null, null);
        return java.util.Arrays.stream(services)
                .map(PrintService::getName)
                .toList();
    }

    public boolean print(PrintJobConfig config) {
        PDDocument document = documentManager.openDocument(config.documentPath());
        try {
            PrintService printService = findPrinter(config.printerName());
            if (printService == null) {
                log.warn("Printer not found: {}", config.printerName());
                return false;
            }

            PrinterJob job = PrinterJob.getPrinterJob();
            job.setPrintService(printService);
            job.setPageable(new PDFPageable(document));

            PrintRequestAttributeSet attributes = new HashPrintRequestAttributeSet();
            attributes.add(new Copies(config.copies()));
            attributes.add(config.collate() ? SheetCollate.COLLATED : SheetCollate.UNCOLLATED);
            attributes.add(new PageRanges(config.startPage(), config.endPage()));
            attributes.add(config.orientation().equalsIgnoreCase("landscape")
                    ? OrientationRequested.LANDSCAPE : OrientationRequested.PORTRAIT);

            job.print(attributes);
            log.info("Print job submitted: {} copies of pages {}-{} of {}",
                    config.copies(), config.startPage(), config.endPage(), config.documentPath());
            return true;
        } catch (Exception e) {
            log.error("Print job failed", e);
            return false;
        } finally {
            documentManager.closeDocument(config.documentPath());
        }
    }

    private PrintService findPrinter(String name) {
        if (name == null || name.isEmpty()) {
            return PrintServiceLookup.lookupDefaultPrintService();
        }
        PrintService[] services = PrintServiceLookup.lookupPrintServices(null, null);
        for (PrintService service : services) {
            if (service.getName().equalsIgnoreCase(name)) {
                return service;
            }
        }
        return PrintServiceLookup.lookupDefaultPrintService();
    }
}
