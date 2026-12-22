package com.xhibril.snipr.repository;

import com.xhibril.snipr.model.Folder;
import com.xhibril.snipr.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface FolderRepository extends JpaRepository<Folder, Long> {

    Optional<Folder> findByUserIdAndName(Long userId, String folderName);

    Optional<Folder> findByUserIdAndId(Long userId, Long folderId);


    Folder findFolderByUserIdAndId (Long userId, Long folderId);


    @Modifying
    @Query("UPDATE Folder f SET f.parent = :parent WHERE f.id = :id")
    void moveFolder(@Param("parent") Folder parent,
                     @Param("id") Long id);

    List<Folder> findByUserIdAndIsDeletedFalse(Long userId);

    @Modifying
    @Query("UPDATE Folder f SET f.isPinned = :isPinned  WHERE f.id = :folderId")
    void updatePinStatus(@Param("isPinned") Boolean isPinned,
                         @Param("folderId") Long folderId);


    List<Folder> findByUserIdAndIsPinnedTrueAndIsDeletedFalse(Long userId);

    List<Folder> findByUserIdAndIsSharedTrueAndIsDeletedFalse(Long userId);



    @Query ("""





SELECT f FROM Folder f
LEFT JOIN f.parent p
WHERE f.user.id = :userId
AND (f.isPinned = true OR p.isPinned = true)
AND (f.isDeleted = false)
""")
    List<Folder> findPinnedFolders(@Param("userId") Long userId);




    @Query("""
            SELECT f FROM Folder f 
            WHERE f.user.id = :userId
            AND f.isDeleted = true
            AND f.deletedAt > :time
            """)
    List<Folder> findDeletedFolders(@Param("userId") Long userId,
                                   @Param("time") LocalDateTime time);


    @Modifying
    @Query("""
            DELETE FROM Folder f 
            WHERE f.deletedAt < :time
            """)
    void deleteExpiredFolders(@Param("time") LocalDateTime time);

    void deleteByUserIdAndIsDeletedTrue(Long userId);

    void deleteAllByUser(User user);



    Optional<Folder> findByUserIdAndNameAndIsDeletedFalse(Long userId, String name);

    Optional<Folder> findByUserIdAndParentIsNullAndNameAndIsDeletedFalse(Long userId, String name);

    Optional<Folder> findByUserIdAndParentIdAndNameAndIsDeletedFalse(Long userId, Long parentId, String name);

    List<Folder> findByUserIdAndParentIdAndIsDeletedFalse(Long userId, Long parentId);


    Folder[] findByUserIdAndParentIdAndIsDeletedTrue(Long userId, Long id);

    Long parent(Folder parent);
}
