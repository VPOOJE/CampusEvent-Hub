package com.campus.campus_event.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "forum_posts")
public class ForumPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "userId")
    private Long userId;

    @Column(name = "eventId")
    private Long eventId;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Column(name = "userName")
    private String userName;

    @Column(name = "createdAt")
    private String createdAt;

    @Column(name = "replies", columnDefinition = "TEXT")
    private String replies;
}