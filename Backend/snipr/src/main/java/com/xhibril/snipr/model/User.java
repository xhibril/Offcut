package com.xhibril.snipr.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;

    private String username;

    private String password;

    private boolean verified;

    Instant lastExport;

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public boolean getIsVerified() { return verified; }

    public void setId(Long id) { this.id = id; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setIsVerified(boolean verified) { this.verified = verified; }


    public void setUsername(String username){this.username = username;}
    public String getUsername(){
        return username;
    }

    public void setLastExport(Instant lastExport){
        this.lastExport = lastExport;
    }

    public Instant getLastExport(){
        return lastExport;
    }
}
