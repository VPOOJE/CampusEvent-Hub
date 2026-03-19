package com.campus.campus_event.controller;

import com.campus.campus_event.model.ForumPost;
import com.campus.campus_event.repository.ForumPostRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ForumController {

    @Autowired
    private ForumPostRepository forumPostRepository;

    private final ObjectMapper mapper = new ObjectMapper();

    @GetMapping("/forum")
    public List<ForumPost> getPosts(
            @RequestParam(required = false) Long eventId) {
        if (eventId != null) {
            return forumPostRepository.findByEventId(eventId);
        }
        return forumPostRepository.findAll();
    }

    @PostMapping("/forum")
    public ForumPost createPost(@RequestBody ForumPost post) {
        post.setCreatedAt(LocalDateTime.now().toString());
        post.setReplies("[]");
        return forumPostRepository.save(post);
    }

    @PostMapping("/forum/{id}/reply")
    public ResponseEntity<?> addReply(
            @PathVariable Long id,
            @RequestBody Map<String, Object> replyData) {
        return forumPostRepository.findById(id).map(post -> {
            try {
                List<Map<String, Object>> replies = new ArrayList<>();
                if (post.getReplies() != null && !post.getReplies().equals("[]")) {
                    replies = mapper.readValue(post.getReplies(), List.class);
                }
                Map<String, Object> reply = new HashMap<>();
                reply.put("id", replies.size() + 1);
                reply.put("userId", replyData.get("userId"));
                reply.put("userName", replyData.get("userName"));
                reply.put("content", replyData.get("content"));
                reply.put("createdAt", LocalDateTime.now().toString());
                replies.add(reply);
                post.setReplies(mapper.writeValueAsString(replies));
                return ResponseEntity.ok(forumPostRepository.save(post));
            } catch (Exception e) {
                return ResponseEntity.status(500)
                    .body(Map.of("error", "Failed to add reply"));
            }
        }).orElse(ResponseEntity.notFound().build());
    }
}