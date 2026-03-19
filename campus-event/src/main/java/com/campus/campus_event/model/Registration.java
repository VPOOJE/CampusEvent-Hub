package com.campus.campus_event.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "registrations")
public class Registration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "userId")
    private Long userId;

    @Column(name = "eventId")
    private Long eventId;

    @Column(name = "teamName")
    private String teamName;

    @Column(name = "leaderPhone")
    private String leaderPhone;

    @Column(name = "members", columnDefinition = "TEXT")
    private String members;

    @Column(name = "memberCount")
    private Integer memberCount;

    @Column(name = "paymentScreenshot")
    private String paymentScreenshot;

    @Column(name = "status")
    private String status;

    @Column(name = "checkedIn")
    private Boolean checkedIn = false;

    @Column(name = "certificateIssued")
    private Boolean certificateIssued = false;

    @Column(name = "createdAt")
    private String createdAt;
}