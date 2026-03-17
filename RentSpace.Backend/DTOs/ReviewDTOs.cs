using System;
using System.ComponentModel.DataAnnotations;

namespace RentalBookingSystem.API.DTOs
{
    public class ReviewDto
    {
        public int ReviewId { get; set; }
        public int ListingId { get; set; }
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class CreateReviewDto
    {
        [Required]
        public int ListingId { get; set; }
        [Required]
        [Range(1, 5)]
        public int Rating { get; set; }
        [Required]
        public string Comment { get; set; } = string.Empty;
    }
}
