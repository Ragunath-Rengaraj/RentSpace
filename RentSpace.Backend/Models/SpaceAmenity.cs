using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RentalBookingSystem.API.Models
{
    public class SpaceAmenity
    {
        [Key]
        public int AmenityId { get; set; }

        [Required]
        public int SpaceId { get; set; }

        [ForeignKey("SpaceId")]
        public RentalSpace Space { get; set; } = null!;

        [Required]
        [StringLength(100)]
        public string AmenityName { get; set; } = string.Empty;
    }
}
