using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace RentalBookingSystem.API.Models
{
    public class Category
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(255)]
        public string IconUrl { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public ICollection<SubCategory> SubCategories { get; set; } = new List<SubCategory>();
    }
}
