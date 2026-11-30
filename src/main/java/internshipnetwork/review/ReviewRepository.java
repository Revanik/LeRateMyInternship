package internshipnetwork.review;

import java.util.List;
import java.time.LocalDateTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("""
            SELECT r FROM Review r
            WHERE (:q = '' OR LOCATE(LOWER(:q), LOWER(r.companyName)) > 0
                OR LOCATE(LOWER(:q), LOWER(r.positionTitle)) > 0
                OR LOCATE(LOWER(:q), LOWER(r.title)) > 0)
              AND (:location = '' OR LOCATE(LOWER(:location), LOWER(r.location)) > 0)
              AND (:company = '' OR LOCATE(LOWER(:company), LOWER(r.companyName)) > 0)
              AND (:major = '' OR LOCATE(LOWER(:major), LOWER(r.major)) > 0)
              AND (:postedWithin = 0 OR r.createdAt >= :since)
              AND (:compensation = ''
                OR (:compensation = 'paid' AND r.paid = true)
                OR (:compensation = 'unpaid' AND r.paid = false))
            ORDER BY r.createdAt DESC, r.id DESC
            """)
    List<Review> search(
            @Param("q") String q,
            @Param("location") String location,
            @Param("company") String company,
            @Param("major") String major,
            @Param("postedWithin") int postedWithin,
            @Param("since") LocalDateTime since,
            @Param("compensation") String compensation);
}
