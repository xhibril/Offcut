package com.xhibril.snipr.dto.snippet;

import java.util.List;

public class SnippetResponse {

    private Long id;
    private String name;
    private String body;
    private String title;
    private Long parentId;
    private String message;
    private Boolean isPinned;
    private List<String> tags;
    private Integer tagAmount;
    private Boolean isDeleted;
    private Long daysRemaining;

    public SnippetResponse(
            Long id,
            String name,
            String title,
            String body,
            List<String> tags,
            Boolean isPinned,
            Long parentId
    ) {
        this.id = id;
        this.name = name;
        this.title = title;
        this.body = body;
        this.tags = tags;
        this.isPinned = isPinned;
        this.parentId = parentId;
    }



    public SnippetResponse(String message) {
        this.message = message;
    }

    public SnippetResponse() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Long getParentId() {
        return parentId;
    }

    public void setFolderId(Long parentId) {
        this.parentId = parentId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public void setIsPinned(Boolean isPinned){
        this.isPinned = isPinned;
    }

    public Boolean getIsPinned(){
        return isPinned;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }


    public void setTagAmount(Integer tagAmount){
        this.tagAmount = tagAmount;
    }

    public Integer getTagAmount(){
        return tagAmount;
    }

    public Boolean getIsDeleted(){
        return isDeleted;
    }

    public void setIsDeleted(Boolean isDeleted){
        this.isDeleted = isDeleted;
    }

    public Long getDaysRemaining(){
        return daysRemaining;
    }

    public void setDaysRemaining(Long daysRemaining){
        this.daysRemaining = daysRemaining;
    }
}