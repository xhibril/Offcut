package com.xhibril.snipr.dto.snippet;

import com.xhibril.snipr.model.Folder;
import com.xhibril.snipr.model.Snippet;

import java.util.List;

public class FolderCopyResponse {

    private List<FolderResponse> folders;
    private List<SnippetResponse> snippets;
    private String message;


    public FolderCopyResponse(List<FolderResponse> folders, List<SnippetResponse> snippets) {
        this.folders = folders;
        this.snippets = snippets;
    }


    public FolderCopyResponse(String message){
        this.message = message;
    }

    public List<FolderResponse> getFolders() {
        return folders;
    }

    public List<SnippetResponse> getSnippets() {
        return snippets;
    }

    public void setMessage(String message){
        this.message= message;
    }

    public String getMessage(){
        return message;
    }
}