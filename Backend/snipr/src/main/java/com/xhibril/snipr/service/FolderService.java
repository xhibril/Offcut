package com.xhibril.snipr.service;

import com.xhibril.snipr.dto.api.ApiResponse;
import com.xhibril.snipr.dto.snippet.FolderCopyResponse;
import com.xhibril.snipr.dto.snippet.FolderRequest;
import com.xhibril.snipr.dto.snippet.FolderResponse;
import com.xhibril.snipr.dto.snippet.SnippetResponse;
import com.xhibril.snipr.model.Folder;
import com.xhibril.snipr.model.Snippet;
import com.xhibril.snipr.model.User;
import com.xhibril.snipr.repository.FolderRepository;
import com.xhibril.snipr.repository.SnippetRepository;
import com.xhibril.snipr.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class FolderService {

    private final UserRepository userRepo;
    private final FolderRepository folderRepo;
    private final SnippetRepository snippetRepo;
    private final CommonService commonService;

    public FolderService(UserRepository userRepo,
                         FolderRepository folderRepo,
                         SnippetRepository snippetRepo, CommonService commonService){
        this.userRepo = userRepo;
        this.folderRepo = folderRepo;
        this.snippetRepo = snippetRepo;
        this.commonService = commonService;
    }


    public ResponseEntity<FolderResponse> addFolder(Long userId, FolderRequest request) {
        Optional<User> userOpt = userRepo.findById(userId);

        if (!commonService.isFolderNameValid(userId, request.getParentId(), request.getName())) {
            return ResponseEntity.badRequest().body(new FolderResponse("Folder already exists"));
        }

        if (userOpt.isPresent()) {
            User user = userOpt.get();

            Folder folder = new Folder();
            folder.setUser(user);
            folder.setName(request.getName());


            if(request.getParentId() != null){
                Optional<Folder> folderOpt = folderRepo.findById(request.getParentId());
                folderOpt.ifPresent(folder::setParent);

            }


            Folder folderSaved = folderRepo.save(folder);

            FolderResponse folderResponse = new FolderResponse();
            folderResponse.setName(folderSaved.getName());
            folderResponse.setId(folderSaved.getId());
            folderResponse.setMessage("Folder successfully created");

            return ResponseEntity.ok().body(folderResponse);
        } else {
            return ResponseEntity.badRequest().body(new FolderResponse("Invalid request"));
        }
    }



    @Transactional
    public ResponseEntity<ApiResponse> deleteFolder(Long userId, Long folderId) {
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);

        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }

        Folder folder = folderOpt.get();

        folder.setIsDeleted(true);
        folder.setDeletedAt(LocalDateTime.now());
        folderRepo.save(folder);
        snippetRepo.updateDeletedByUserIdAndParentId(userId, folderId, true, LocalDateTime.now());

        return ResponseEntity.ok().body(new ApiResponse("Folder moved to trash"));
    }


    @Transactional
    public ResponseEntity<ApiResponse> permanentlyDeleteFolder(Long userId, Long folderId) {
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);

        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }

        Folder folder = folderOpt.get();

        if (!Boolean.TRUE.equals(folder.getIsDeleted())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Folder is not in trash"));
        }

        snippetRepo.deleteByUserIdAndParentId(userId, folderId);
        folderRepo.delete(folder);

        return ResponseEntity.ok().body(new ApiResponse("Folder permanently deleted"));
    }

    public List<FolderResponse> getFolders(Long userId, ItemView view) {
        List<Folder> folders;

        switch (view) {
            case ALL -> folders = folderRepo.findByUserIdAndIsDeletedFalse(userId);
            case PINNED -> folders = folderRepo.findByUserIdAndIsPinnedTrueAndIsDeletedFalse(userId);
            case SHARED -> folders = folderRepo.findByUserIdAndIsSharedTrueAndIsDeletedFalse(userId);
            case DELETED -> folders = folderRepo.findDeletedFolders(userId, LocalDateTime.now().minusDays(30));
            default -> throw new IllegalArgumentException("Invalid view");
        }

        return folders.stream()
                .map(this::toFolderResponse)
                .toList();
    }


    public FolderResponse toFolderResponse(Folder folder) {
        FolderResponse folderResponse = new FolderResponse();
        folderResponse.setId(folder.getId());
        folderResponse.setName(folder.getName());
        folderResponse.setIsPinned(folder.getIsPinned());
        folderResponse.setIsDeleted(folder.getIsDeleted());

        if (folder.getIsDeleted()) {
            Long days = 30 - ChronoUnit.DAYS.between(folder.getDeletedAt(), LocalDateTime.now());
            folderResponse.setDaysRemaining(days);
        }


        if(folder.getParent() != null){
            folderResponse.setParentId(folder.getParent().getId());
        }




        return folderResponse;
    }



    @Transactional
    public ResponseEntity<ApiResponse> updateFolderPinStatus(Long userId, Long folderId) {
        Optional<Folder> folderOpt = folderRepo.findById(folderId);

        if (folderOpt.isPresent()) {
            Folder folder = folderOpt.get();
            User user = folder.getUser();

            if (user.getId() == userId) {
                Boolean pinStatus = !Boolean.TRUE.equals(folder.getIsPinned());
                folderRepo.updatePinStatus(pinStatus, folderId);
                return ResponseEntity.ok().body(new ApiResponse("Snippet successfully updated"));
            }
        }
        return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
    }


    @Transactional
    public ResponseEntity<ApiResponse> recoverFolder(Long userId, Long folderId) {
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);
        List<Snippet> snippets =
                snippetRepo.findByUserIdAndParentId(userId, folderId);

        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }
        Folder folder = folderOpt.get();

        String name = folder.getName();

        Long parentId = null;

        if(folder.getParent() != null){
            parentId = folder.getParent().getId();
        }
        if(!commonService.isFolderNameValid(userId,  parentId,   name)){
            return ResponseEntity.badRequest().body(new ApiResponse("This folder already exists"));
        }

        folder.setDeletedAt(null);
        folder.setIsDeleted(false);
        folderRepo.save(folder);

        if (!snippets.isEmpty()) {
            snippetRepo.updateDeletedByUserIdAndParentId(userId, folderId, false, null);
        }

        return ResponseEntity.ok().body(new ApiResponse("Folder successfully recovered"));
    }

    public ResponseEntity<ApiResponse> renameFolder(Long userId, Long folderId, FolderRequest request) {
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);
        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }

        if(!commonService.isFolderNameValid(userId, request.getParentId(), request.getName())){
            return ResponseEntity.badRequest().body(new ApiResponse("This folder already exists"));
        }

        Folder folder = folderOpt.get();
        folder.setName(request.getName());
        folderRepo.save(folder);
        return ResponseEntity.ok().body(new ApiResponse("Folder successfully updated"));
    }


    @Transactional
    public ResponseEntity<FolderCopyResponse> copyFolder(Long userId, Long folderId,
                                                         FolderRequest request) {
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);

        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new FolderCopyResponse("Invalid request"));
        }

        if(!commonService.isFolderNameValid(userId, request.getParentId(), request.getName())){
            return ResponseEntity.badRequest().body(new FolderCopyResponse("This folder already exists"));
        }

        Folder originalFolder = folderOpt.get();

        Folder copiedFolder = new Folder();
        copiedFolder.setName(request.getName());
        copiedFolder.setUser(originalFolder.getUser());
        copiedFolder.setIsPinned(originalFolder.getIsPinned());

        Folder savedFolder = folderRepo.save(copiedFolder);


        List<Snippet> originalSnippets =
                snippetRepo.findByUserIdAndParentId(userId, folderId);

        List<Snippet> newSnippets = new ArrayList<>();
        List<SnippetResponse> snippetResponses = new ArrayList<>();

        for (Snippet original : originalSnippets) {
            Snippet copy = new Snippet();

            copy.setUser(original.getUser());
            copy.setParent(savedFolder);
            copy.setName(original.getName());
            copy.setTitle(original.getTitle());
            copy.setBody(original.getBody());
            copy.setTags(new ArrayList<>(original.getTags()));

            copy.setIsPinned(original.getIsPinned());
            newSnippets.add(copy);

            SnippetResponse response = new SnippetResponse();

            response.setId(original.getId());
            response.setFolderId(savedFolder.getId());
            response.setName(original.getName());
            response.setTitle(original.getTitle());
            response.setBody(original.getTitle());
            response.setTags(original.getTags());

            response.setIsPinned(original.getIsPinned());
            snippetResponses.add(response);
        }
        snippetRepo.saveAll(newSnippets);

        FolderCopyResponse folderCopyResponse = new FolderCopyResponse(savedFolder, snippetResponses);

        return ResponseEntity.ok(folderCopyResponse);
    }




    @Transactional
    public ResponseEntity<ApiResponse> moveFolder(Long userId, Long folderId, FolderRequest.Move request){
        System.out.println("HELOOOOOOOOOOOOOOOOOOOOO");
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);
        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("folderOpt is empty"));
        }

        Folder folder = folderOpt.get();
        String name = folder.getName();

        if(!commonService.isSnippetNameValid(userId, request.parentId(), name)){
            return ResponseEntity.badRequest().body(new ApiResponse("This file already exists"));
        }

        // move to root
        if(request.parentId() == null){
            folderRepo.moveFolder(null, folderId);
            return ResponseEntity.ok().body(new ApiResponse("Folder successfully moved"));
        }

        // move to folder
        Optional<Folder> parentOpt = folderRepo.findByUserIdAndId(userId, request.parentId());

        if(parentOpt.isEmpty()){
            return ResponseEntity.badRequest().body(new ApiResponse("parent Opt is empty"));
        }

        snippetRepo.moveSnippet(parentOpt.get(), folderId);

        return ResponseEntity.ok().body(new ApiResponse("Folder successfully moved"));
    }




}
