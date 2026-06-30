package com.docfusion.statistics.controller;

import com.docfusion.entity.ReadingStatisticsEntity;
import com.docfusion.repository.ReadingStatisticsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final ReadingStatisticsRepository readingStatisticsRepository;

    @GetMapping("/{documentId}")
    public ResponseEntity<?> getStatistics(@PathVariable String documentId) {
        List<ReadingStatisticsEntity> stats = readingStatisticsRepository.findByDocumentId(documentId);
        return ResponseEntity.ok(stats);
    }

    @GetMapping
    public ResponseEntity<?> getAllStatistics() {
        List<ReadingStatisticsEntity> all = readingStatisticsRepository.findAll();
        return ResponseEntity.ok(all);
    }

    @PostMapping("/track")
    public ResponseEntity<?> trackSession(@RequestBody Map<String, Object> request) {
        ReadingStatisticsEntity entity = new ReadingStatisticsEntity();
        entity.setDocumentId((String) request.get("documentId"));
        entity.setUserId((String) request.get("userId"));
        if (request.get("sessionStart") != null) {
            entity.setSessionStart(Instant.parse((String) request.get("sessionStart")));
        }
        if (request.get("sessionEnd") != null) {
            entity.setSessionEnd(Instant.parse((String) request.get("sessionEnd")));
        }
        if (request.get("pagesRead") != null) {
            entity.setPagesRead((Integer) request.get("pagesRead"));
        }
        if (request.get("totalTimeSeconds") != null) {
            entity.setTotalTimeSeconds(((Number) request.get("totalTimeSeconds")).longValue());
        }
        entity = readingStatisticsRepository.save(entity);
        return ResponseEntity.ok(entity);
    }
}
