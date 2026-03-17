using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalBookingSystem.API.Models
{
    public class SubCategory
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int CategoryId { get; set; }

        [ForeignKey("CategoryId")]
        public Category Category { get; set; } = null!;

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        // E.g., "Day", "Hour"
        [Required]
        [StringLength(20)]
        public string PricingUnit { get; set; } = "Day";

        public ICollection<Listing> Listings { get; set; } = new List<Listing>();
    }
}
