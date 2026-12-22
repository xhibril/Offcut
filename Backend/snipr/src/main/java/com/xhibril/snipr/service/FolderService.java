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
import java.util.Objects;
import java.util.Optional;

@Service
public class FolderService {

    private final UserRepository userRepo;
    private final FolderRepository folderRepo;
    private final SnippetRepository snippetRepo;
    private final CommonService commonService;
    private final SnippetService snippetService;

    public FolderService(UserRepository userRepo,
                         FolderRepository folderRepo,
                         SnippetRepository snippetRepo, CommonService commonService, SnippetService snippetService) {
        this.userRepo = userRepo;
        this.folderRepo = folderRepo;
        this.snippetRepo = snippetRepo;
        this.commonService = commonService;
        this.snippetService = snippetService;
    }


    // same check as frontend
    private boolean canPutInside(Folder parent, Long movingId) {
        int depth = 0;
        for (Folder f = parent; f != null; f = f.getParent()) {

            if (f.getId().equals(movingId) || ++depth >= 5) {
                return false;
            }
        }
        return true;
    }


    public ResponseEntity<FolderResponse> addFolder(Long userId, FolderRequest request) {
        Optional<User> userOpt = userRepo.findById(userId);


        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new FolderResponse("Something went wrong, please try again"));
        }

        if (!commonService.isFolderNameValid(userId, request.getParentId(), request.getName())) {
            return ResponseEntity.badRequest().body(new FolderResponse("Folder already exists"));
        }


        User user = userOpt.get();

        Folder folder = new Folder();
        folder.setUser(user);
        folder.setName(request.getName());
        folder.setIsPinned(request.getIsPinned());

        Optional<Folder> parentOpt;

        if (request.getParentId() != null) {
            parentOpt = folderRepo.findById(request.getParentId());

            if (parentOpt.isPresent()) {
                if (!canPutInside(parentOpt.get(), null)) {
                    return ResponseEntity.badRequest().body(new FolderResponse("Folders can only go 5 levels deep"));
                }
                parentOpt.ifPresent(folder::setParent);
            }
        }

        Folder savedFolder = folderRepo.save(folder);

        FolderResponse folderResponse = new FolderResponse();
        folderResponse.setName(savedFolder.getName());
        folderResponse.setId(savedFolder.getId());
        folderResponse.setMessage("Folder successfully created");

        if (savedFolder.getParent() != null) {
            folderResponse.setParentId(savedFolder.getParent().getId());
        }

        return ResponseEntity.ok().body(folderResponse);
    }



    @Transactional
    public ResponseEntity<ApiResponse> deleteFolder(Long userId, Long folderId) {
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);

        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }

        trashFolder(userId, folderOpt.get(), LocalDateTime.now());
        return ResponseEntity.ok().body(new ApiResponse("Folder moved to trash"));
    }



    private void trashFolder(Long userId, Folder folder, LocalDateTime now){
        folder.setIsDeleted(true);
        folder.setDeletedAt(now);
        folderRepo.save(folder);
        snippetRepo.updateDeletedByUserIdAndParentId(userId, folder.getId(), true, now);

        // delete sub folders w its files
        for(Folder sub : folderRepo.findByUserIdAndParentIdAndIsDeletedFalse(userId, folder.getId())){
            trashFolder(userId, sub, now);
        }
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

        folderRepo.delete(folder);

        return ResponseEntity.ok().body(new ApiResponse("Folder permanently deleted"));
    }







    public List<FolderResponse> getFolders(Long userId, ItemView view) {
        List<Folder> folders;

        switch (view) {
            case ALL -> folders = folderRepo.findByUserIdAndIsDeletedFalse(userId);
            case PINNED -> folders = folderRepo.findPinnedFolders(userId);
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

            if (Objects.equals(user.getId(), userId)) {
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
        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Something went wrong, please try again"));
        }
        Folder folder = folderOpt.get();
        String name = folder.getName();
        Long parentId = null;

        if(folder.getParent() != null){
            parentId = folder.getParent().getId();
        }

        if(!commonService.isFolderNameValid(userId,  parentId, name)){
            return ResponseEntity.badRequest().body(new ApiResponse("This folder already exists"));
        }

        restoreFolder(userId, folder);

        return ResponseEntity.ok().body(new ApiResponse("Folder successfully recovered"));
    }




    private void restoreFolder(Long userId, Folder folder){
        folder.setDeletedAt(null);
        folder.setIsDeleted(false);
        folderRepo.save(folder);

        Boolean doesContainSnippets = snippetRepo.existsByUserIdAndParentIdAndIsDeletedTrue(userId, folder.getId());
        if (doesContainSnippets) {
            snippetRepo.updateDeletedByUserIdAndParentId(userId, folder.getId(), false, null);
        }


        for(Folder sub : folderRepo.findByUserIdAndParentIdAndIsDeletedTrue(userId, folder.getId())){
            restoreFolder(userId, sub);
        }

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
        Optional<User> userOpt = userRepo.findById(userId);

        if (folderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new FolderCopyResponse("Could not copy folder, please try again"));
        }

        if (!commonService.isFolderNameValid(userId, request.getParentId(), request.getName())) {
            return ResponseEntity.badRequest().body(new FolderCopyResponse("This folder already exists"));
        }


        List<SnippetResponse> newSnippets = new ArrayList<>();
        List<FolderResponse> newFolders = new ArrayList<>();
        Folder parent = folderRepo.findFolderByUserIdAndId(userId, request.getParentId());
        FolderCopyResponse folderCopyResponse = copyFolderTree(userId, folderOpt.get(), request.getName(), parent, newSnippets, newFolders);


        return ResponseEntity.ok().body(folderCopyResponse);
    }




    private FolderCopyResponse copyFolderTree(Long userId, Folder folder, String name, Folder parent, List<SnippetResponse> newSnippets,
                                                                                           List<FolderResponse> newFolders){
        // save folder n add to new folders list
        Folder copyFolder = new Folder();
        copyFolder.setName(name);
        copyFolder.setUser(folder.getUser());
        copyFolder.setIsPinned(folder.getIsPinned());
        copyFolder.setUser(folder.getUser());
        copyFolder.setParent(parent);

        Folder savedFolder = folderRepo.save(copyFolder);
        newFolders.add(toFolderResponse(savedFolder));

        //  copy files for that folder n add to new snippets
        for(Snippet cs : snippetRepo.findByUserIdAndParentIdAndIsDeletedFalse(userId, folder.getId())){
            Snippet copySnippet = new Snippet();

            copySnippet.setUser(cs.getUser());
            copySnippet.setParent(savedFolder);
            copySnippet.setName(cs.getName());
            copySnippet.setTitle(cs.getTitle());
            copySnippet.setBody(cs.getBody());
            copySnippet.setTags(new ArrayList<>(cs.getTags()));
            copySnippet.setIsPinned(cs.getIsPinned());

           Snippet savedSnippet =  snippetRepo.save(copySnippet);
            newSnippets.add(snippetService.toSnippetResponse(savedSnippet));
        }

        // recall func n replace parent id with the id of the folder saved above
        for (Folder sub : folderRepo.findByUserIdAndParentIdAndIsDeletedFalse(userId, folder.getId())){
            copyFolderTree(userId, sub, sub.getName(), savedFolder, newSnippets, newFolders);
        }

        return new FolderCopyResponse(newFolders, newSnippets);
    }




    @Transactional
    public ResponseEntity<ApiResponse> moveFolder(Long userId, Long folderId, FolderRequest.Move request){
        Optional<Folder> folderOpt = folderRepo.findByUserIdAndId(userId, folderId);




        if (folderOpt.isEmpty() || Objects.equals(folderId, request.parentId())) { // prevent folder from being dropped in itself
            return ResponseEntity.badRequest().body(new ApiResponse("Something went wrong, please try again"));
        }


        Folder parent = null;

        if(request.parentId() != null){
            Optional<Folder> parentOpt = folderRepo.findByUserIdAndId(userId, request.parentId());

            if(parentOpt.isEmpty()){
                return ResponseEntity.badRequest().body(new ApiResponse("Something went wrong, please try again"));
            }

            parent = parentOpt.get();

            if(!canPutInside(parent, folderId)){
                return ResponseEntity.badRequest().body(new ApiResponse("Cannot move this folder to the selected location"));
            }
        }

        Folder folder = folderOpt.get();
        String name = folder.getName();

        if(!commonService.isSnippetNameValid(userId, request.parentId(), name)){
            return ResponseEntity.badRequest().body(new ApiResponse("This file already exists"));
        }

        // move to root
        if(parent == null){
            folderRepo.moveFolder(null, folderId);
            return ResponseEntity.ok().body(new ApiResponse("Folder successfully moved"));
        }

        // move to folder
        Optional<Folder> parentOpt = folderRepo.findByUserIdAndId(userId, request.parentId());

        if(parentOpt.isEmpty()){
            return ResponseEntity.badRequest().body(new ApiResponse("Something went wrong, please try again"));
        }

        folderRepo.moveFolder(parentOpt.get(), folderId);

        return ResponseEntity.ok().body(new ApiResponse("Folder successfully moved"));
    }




}
