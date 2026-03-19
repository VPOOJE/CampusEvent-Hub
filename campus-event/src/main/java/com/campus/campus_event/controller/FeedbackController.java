package com.campus.campus_event.controller;

import com.campus.campus_event.model.Feedback;
import com.campus.campus_event.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @GetMapping("/feedback")
    public List<Feedback> getFeedback(
            @RequestParam(required = false) Long eventId) {
        if (eventId != null) {
            return feedbackRepository.findByEventId(eventId);
        }
        return feedbackRepository.findAll();
    }

    @PostMapping("/feedback")
    public Feedback submitFeedback(@RequestBody Feedback feedback) {
        feedback.setCreatedAt(LocalDateTime.now().toString());
        return feedbackRepository.save(feedback);
    }
}