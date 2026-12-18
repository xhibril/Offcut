package com.xhibril.snipr.repository;

import com.xhibril.snipr.model.Folder;
import com.xhibril.snipr.model.Snippet;
import com.xhibril.snipr.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SnippetRepository extends JpaRepository<Snippet, Long> {

    @Modifying
    @Query("UPDATE Snippet s SET s.parent = :parent WHERE s.id = :id")
    void moveSnippet(@Param("parent") Folder parent,
                     @Param("id") Long id);

    Optional<Snippet> findByUserIdAndId(Long userId, Long snippetId);

    void deleteByUserIdAndParentId(Long userId, Long folderId);




    @Modifying
    @Query("UPDATE Snippet s SET s.isPinned = :isPinned  WHERE s.id = :snippetId")
    void updatePinStatus(@Param("isPinned") Boolean isPinned,
                         @Param("snippetId") Long snippetId);


    List<Snippet> findByUserIdAndIsDeletedFalse(Long userId);


    @Modifying
    @Query("UPDATE Snippet s SET s.isDeleted = :isDeleted, s.deletedAt = :deletedAt WHERE s.user.id = :userId AND s.parent.id = :parentId")
    void updateDeletedByUserIdAndParentId(@Param("userId") Long userId,
                                          @Param("parentId") Long parentId,
                                          @Param("isDeleted") Boolean isDeleted,
                                          @Param("deletedAt") LocalDateTime deletedAt);



    List<Snippet> findByUserIdAndIsSharedTrueAndIsDeletedFalse(Long userId);



    @Query("""
            SELECT s FROM Snippet s
            WHERE s.user.id = :userId 
            AND s.isDeleted = true 
            AND s.deletedAt > :time
            """)
    List<Snippet> findDeletedSnippets(@Param("userId") Long userId,
                                     @Param("time") LocalDateTime time);


    @Modifying
    @Query("""
            DELETE FROM Snippet s 
            WHERE s.deletedAt < :time
            """)
    void deleteExpiredFiles(@Param("time") LocalDateTime time);

    List<Snippet> findByUserIdAndParentId(Long userId, Long folderId);


    @Query("""
            SELECT s FROM Snippet s 
            LEFT JOIN s.parent p
            WHERE s.user.id = :userId
            AND (s.isPinned = true OR p.isPinned = true)
            AND s.isDeleted = false
            """)
    List<Snippet> findStarredSnippets(@Param("userId") Long userId);


    void deleteByUserIdAndIsDeletedTrue(Long userId);

    void deleteAllByUser(User user);


    Optional<Snippet> findByUserIdAndParentIsNullAndNameAndIsDeletedFalse(Long userId, String name);



    Optional<Snippet> findByUserIdAndParentIdAndNameAndIsDeletedFalse(Long userId, Long folderId, String name);

    Boolean existsByUserIdAndParentIdAndIsDeletedTrue(Long userId, Long id);

    Snippet[] findByUserIdAndParentIdAndIsDeletedFalse(Long userId, Long id);
}
