package com.campus.campus_event.controller;

import com.campus.campus_event.model.Registration;
import com.campus.campus_event.repository.RegistrationRepository;
import com.campus.campus_event.repository.EventRepository;
import com.campus.campus_event.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/registrations")
@CrossOrigin(origins = "*")
public class RegistrationController {

    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private EventRepository eventRepository;
    @Autowired private UserRepository userRepository;

    private final String UPLOAD_DIR = "uploads/";
    private final ObjectMapper mapper = new ObjectMapper();

    // GET all registrations
    @GetMapping
    public List<Map<String, Object>> getAllRegistrations() {
        return registrationRepository.findAll().stream().map(r -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", r.getId());
            map.put("userId", r.getUserId());
            map.put("eventId", r.getEventId());
            map.put("teamName", r.getTeamName());
            map.put("leaderPhone", r.getLeaderPhone());
            map.put("memberCount", r.getMemberCount());
            map.put("status", r.getStatus());
            map.put("checkedIn", r.getCheckedIn());
            map.put("certificateIssued", r.getCertificateIssued());
            map.put("createdAt", r.getCreatedAt());
            map.put("paymentScreenshot", r.getPaymentScreenshot());

            try {
                map.put("members", mapper.readValue(
                    r.getMembers() != null ? r.getMembers() : "[]",
                    List.class));
            } catch (Exception e) {
                map.put("members", List.of());
            }

            eventRepository.findById(r.getEventId())
                .ifPresent(ev -> map.put("event", ev));

            userRepository.findById(r.getUserId()).ifPresent(u -> {
                Map<String, Object> ud = new HashMap<>();
                ud.put("id", u.getId());
                ud.put("name", u.getName());
                ud.put("email", u.getEmail());
                ud.put("department", u.getDepartment());
                map.put("user", ud);
            });
            return map;
        }).collect(Collectors.toList());
    }

    // CHECK if user already registered for event
    @GetMapping("/check")
    public ResponseEntity<?> checkRegistration(
            @RequestParam Long userId,
            @RequestParam Long eventId) {
        Optional<Registration> reg = registrationRepository
            .findByUserIdAndEventId(userId, eventId);
        return ResponseEntity.ok(Map.of("registered", reg.isPresent()));
    }

    // CREATE registration
    @PostMapping
    public ResponseEntity<?> createRegistration(
            @RequestParam Long userId,
            @RequestParam Long eventId,
            @RequestParam String teamName,
            @RequestParam String leaderPhone,
            @RequestParam String members,
            @RequestParam(required = false) MultipartFile paymentScreenshot) {

        // Check duplicate
        if (registrationRepository
                .findByUserIdAndEventId(userId, eventId).isPresent()) {
            return ResponseEntity.status(400)
                .body(Map.of("error", "Already registered for this event"));
        }

        // Count members
        int memberCount = 1;
        try {
            List<?> ml = mapper.readValue(members, List.class);
            memberCount = ml.size();
        } catch (Exception ignored) {}

        // Save screenshot
        String screenshotPath = "";
        if (paymentScreenshot != null && !paymentScreenshot.isEmpty()) {
            try {
                Files.createDirectories(Paths.get(UPLOAD_DIR));
                String filename = System.currentTimeMillis()
                    + "_" + paymentScreenshot.getOriginalFilename();
                Files.write(
                    Paths.get(UPLOAD_DIR + filename),
                    paymentScreenshot.getBytes()
                );
                screenshotPath = "/uploads/" + filename;
            } catch (IOException e) {
                screenshotPath = "";
            }
        }

        Registration reg = new Registration();
        reg.setUserId(userId);
        reg.setEventId(eventId);
        reg.setTeamName(teamName);
        reg.setLeaderPhone(leaderPhone);
        reg.setMembers(members);
        reg.setMemberCount(memberCount);
        reg.setPaymentScreenshot(screenshotPath);
        reg.setStatus("confirmed");
        reg.setCheckedIn(false);
        reg.setCertificateIssued(false);
        reg.setCreatedAt(LocalDateTime.now().toString());

        Registration saved = registrationRepository.save(reg);

        // Return enriched response
        Map<String, Object> response = new HashMap<>();
        response.put("id", saved.getId());
        response.put("userId", saved.getUserId());
        response.put("eventId", saved.getEventId());
        response.put("teamName", saved.getTeamName());
        response.put("leaderPhone", saved.getLeaderPhone());
        response.put("memberCount", saved.getMemberCount());
        response.put("status", saved.getStatus());
        response.put("checkedIn", saved.getCheckedIn());
        response.put("certificateIssued", saved.getCertificateIssued());
        response.put("createdAt", saved.getCreatedAt());
        try {
            response.put("members", mapper.readValue(
                saved.getMembers() != null ? saved.getMembers() : "[]",
                List.class));
        } catch (Exception e) {
            response.put("members", List.of());
        }
        eventRepository.findById(saved.getEventId())
            .ifPresent(ev -> response.put("event", ev));

        return ResponseEntity.ok(response);
    }

    // TOGGLE check-in
    @PutMapping("/{id}/checkin")
    public ResponseEntity<?> toggleCheckIn(@PathVariable Long id) {
        return registrationRepository.findById(id).map(reg -> {
            reg.setCheckedIn(!reg.getCheckedIn());
            return ResponseEntity.ok(registrationRepository.save(reg));
        }).orElse(ResponseEntity.notFound().build());
    }

    // TOGGLE certificate
    @PutMapping("/{id}/certificate")
    public ResponseEntity<?> toggleCertificate(@PathVariable Long id) {
        return registrationRepository.findById(id).map(reg -> {
            reg.setCertificateIssued(!reg.getCertificateIssued());
            return ResponseEntity.ok(registrationRepository.save(reg));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE registration
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRegistration(@PathVariable Long id) {
        registrationRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // VERIFY payment - approve or reject
    @PutMapping("/{id}/verify")
    public ResponseEntity<?> verifyPayment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return registrationRepository.findById(id).map(reg -> {
            String action = body.get("action");
            if ("approve".equals(action)) {
                reg.setStatus("confirmed");
            } else if ("reject".equals(action)) {
                reg.setStatus("rejected");
            }
            return ResponseEntity.ok(registrationRepository.save(reg));
        }).orElse(ResponseEntity.notFound().build());
    }

    // GET screenshot info
    @GetMapping("/{id}/screenshot")
    public ResponseEntity<?> getScreenshot(@PathVariable Long id) {
        return registrationRepository.findById(id).map(reg -> {
            Map<String, Object> res = new HashMap<>();
            res.put("paymentScreenshot", reg.getPaymentScreenshot());
            res.put("status", reg.getStatus());
            return ResponseEntity.ok(res);
        }).orElse(ResponseEntity.notFound().build());
    }
}