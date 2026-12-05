package internshipnetwork.review;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;

@Controller
public class ReviewController {

    private final ReviewRepository reviewRepository;

    public ReviewController(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository; // Spring passes this in
    }

    @GetMapping("/reviews")
    public String list(
            @RequestParam(name = "q", defaultValue = "") String q,
            @RequestParam(name = "location", defaultValue = "") String location,
            @RequestParam(name = "company", defaultValue = "") String company,
            @RequestParam(name = "major", defaultValue = "") String major,
            @RequestParam(name = "postedWithin", defaultValue = "0") int postedWithin,
            @RequestParam(name = "compensation", defaultValue = "") String compensation,
            Model model) {

        String keyword = q.trim();
        location = location.trim();
        company = company.trim();
        major = major.trim();

        if (postedWithin != 0 && postedWithin != 7 && postedWithin != 30) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid time filter");
        }
        if (!compensation.isEmpty() && !compensation.equals("paid") && !compensation.equals("unpaid")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid compensation filter");
        }

        var reviews = reviewRepository.search(keyword, location, company, major, postedWithin,
                LocalDateTime.now().minusDays(postedWithin), compensation);

        model.addAttribute("reviews", reviews);
        model.addAttribute("q", keyword);
        model.addAttribute("location", location);
        model.addAttribute("company", company);
        model.addAttribute("major", major);
        model.addAttribute("postedWithin", postedWithin);
        model.addAttribute("compensation", compensation);
        model.addAttribute("hasCriteria", !keyword.isEmpty() || !location.isEmpty() || !company.isEmpty()
                || !major.isEmpty() || postedWithin != 0 || !compensation.isEmpty());

        return "reviews";
    }

    @GetMapping("/reviews/new")
    public String newForm(Model model) {
        model.addAttribute("review", new Review());
        return "review-form";
    }

    @PostMapping("/reviews")
    public String create(@Valid @ModelAttribute("review") Review review, BindingResult result) {
        if (result.hasErrors()) {
            return "review-form"; // show the form again with error messages
        }
        reviewRepository.save(review);
        return "redirect:/reviews";
    }
}
