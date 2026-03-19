package com.campus.campus_event.controller;

import com.campus.campus_event.model.*;
import com.campus.campus_event.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class StatsController {

    @Autowired private EventRepository eventRepository;
    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private FeedbackRepository feedbackRepository;
    @Autowired private UserRepository userRepository;

    private final ObjectMapper mapper = new ObjectMapper();

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        List<Registration> regs = registrationRepository.findAll();
        List<Feedback> feedbacks = feedbackRepository.findAll();
        List<Event> events = eventRepository.findAll();

        // Basic counts
        stats.put("totalEvents", events.size());
        stats.put("totalUsers", userRepository.findAll().stream()
            .filter(u -> "student".equals(u.getRole())).count());
        stats.put("totalRegistrations", regs.stream()
            .mapToInt(r -> r.getMemberCount() != null ? r.getMemberCount() : 1).sum());
        stats.put("checkedInToday", regs.stream()
            .filter(r -> Boolean.TRUE.equals(r.getCheckedIn()))
            .mapToInt(r -> r.getMemberCount() != null ? r.getMemberCount() : 1).sum());
        stats.put("feedbackReceived", feedbacks.size());

        // Department stats
        Map<String, Integer> deptMap = new HashMap<>();
        for (Registration r : regs) {
            try {
                List<Map<String, Object>> members = mapper.readValue(
                    r.getMembers() != null ? r.getMembers() : "[]", List.class);
                for (Map<String, Object> m : members) {
                    String dept = (String) m.getOrDefault("department", "Unknown");
                    deptMap.put(dept, deptMap.getOrDefault(dept, 0) + 1);
                }
            } catch (Exception ignored) {}
        }
        stats.put("departmentStats", deptMap);

        // Average ratings per event
        Map<String, Map<String, Object>> ratingMap = new HashMap<>();
        for (Feedback f : feedbacks) {
            events.stream().filter(e -> e.getId().equals(f.getEventId()))
                .findFirst().ifPresent(ev -> {
                    ratingMap.computeIfAbsent(ev.getTitle(), k -> {
                        Map<String, Object> m = new HashMap<>();
                        m.put("sum", 0); m.put("count", 0); return m;
                    });
                    Map<String, Object> rm = ratingMap.get(ev.getTitle());
                    rm.put("sum", (int) rm.get("sum") + f.getRating());
                    rm.put("count", (int) rm.get("count") + 1);
                });
        }
        List<Map<String, Object>> avgRatings = ratingMap.entrySet().stream().map(e -> {
            Map<String, Object> r = new HashMap<>();
            r.put("title", e.getKey());
            int sum = (int) e.getValue().get("sum");
            int count = (int) e.getValue().get("count");
            r.put("avg", count > 0 ? Math.round((double) sum / count * 10.0) / 10.0 : 0);
            return r;
        }).collect(Collectors.toList());
        stats.put("avgRatings", avgRatings);

        // Registration trend by month
        Map<String, Integer> trend = new HashMap<>();
        for (Registration r : regs) {
            if (r.getCreatedAt() != null && r.getCreatedAt().length() >= 7) {
                String month = r.getCreatedAt().substring(5, 7);
                trend.put(month, trend.getOrDefault(month, 0) + 1);
            }
        }
        stats.put("trend", trend);

        return stats;
    }
}