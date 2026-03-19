package com.campus.campus_event.controller;

import com.campus.campus_event.model.Event;
import com.campus.campus_event.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Arrays;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    private static final List<String> ALL_HALLS = Arrays.asList(
        "Ragam Hall", "Kalaiyaragam", "Veena Hall",
        "Sangamam", "Ignitron", "Pallavi Hall"
    );

    @GetMapping("/events")
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    @GetMapping("/events/{id}")
    public ResponseEntity<?> getEvent(@PathVariable Long id) {
        return eventRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/events")
    public Event createEvent(@RequestBody Event event) {
        return eventRepository.save(event);
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/halls")
    public ResponseEntity<?> getHalls(
            @RequestParam(required = false) Long excludeEventId) {
        List<Event> allEvents = eventRepository.findAll();
        List<String> bookedHalls = allEvents.stream()
            .filter(e -> excludeEventId == null || !e.getId().equals(excludeEventId))
            .map(Event::getHall)
            .filter(h -> h != null && !h.isEmpty())
            .collect(Collectors.toList());
        List<String> available = ALL_HALLS.stream()
            .filter(h -> !bookedHalls.contains(h))
            .collect(Collectors.toList());
        return ResponseEntity.ok(Map.of(
            "all", ALL_HALLS,
            "available", available,
            "booked", bookedHalls
        ));
    }
}